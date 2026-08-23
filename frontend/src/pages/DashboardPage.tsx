import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { ErrorState } from '../components/StateViews';
import VehicleCard from '../components/VehicleCard';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { extractErrorMessage } from '../services/api';
import { fetchVehicles, purchaseVehicleRequest } from '../services/vehicleService';
import { Vehicle } from '../types';

const PREVIEW_COUNT = 4;

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [purchasingId, setPurchasingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchVehicles()
      .then((data) => {
        if (!cancelled) setVehicles(data);
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePurchase(vehicle: Vehicle) {
    setPurchasingId(vehicle.id);
    try {
      const { vehicle: updated } = await purchaseVehicleRequest(vehicle.id);
      setVehicles((prev) => prev?.map((v) => (v.id === updated.id ? updated : v)) ?? prev);
      showToast(`Purchased ${vehicle.make} ${vehicle.model}!`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setPurchasingId(null);
    }
  }

  const totalModels = vehicles?.length ?? 0;
  const totalStock = vehicles?.reduce((sum, v) => sum + v.quantity, 0) ?? 0;
  const outOfStock = vehicles?.filter((v) => v.quantity === 0).length ?? 0;
  const totalValue = vehicles?.reduce((sum, v) => sum + v.price * v.quantity, 0) ?? 0;
  const categories = new Set(vehicles?.map((v) => v.category)).size;
  const preview = vehicles?.slice(0, PREVIEW_COUNT) ?? [];

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-10">
      <div className="mb-8">
        <p className="text-sm text-soft-gray font-semibold">Welcome back</p>
        <h1 className="text-3xl font-extrabold text-obsidian">{user?.name}</h1>
      </div>

      {error && (
        <ErrorState title="Couldn't load dashboard data" description={error} />
      )}

      {!error && !vehicles && <Spinner label="Loading dashboard…" />}

      {!error && vehicles && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <StatCard label="Vehicle Models" value={totalModels} accent="bg-obsidian" />
            <StatCard label="Total Units In Stock" value={totalStock} accent="bg-deep-blue" />
            <StatCard label="Out of Stock Models" value={outOfStock} accent="bg-racing-red" />
            <StatCard label="Categories" value={categories} accent="bg-amber" />
          </div>

          <div className="card p-6 mb-10">
            <p className="text-sm text-soft-gray font-semibold mb-1">
              Total Inventory Value (in-stock units)
            </p>
            <p className="text-3xl font-extrabold text-obsidian">
              ${totalValue.toLocaleString()}
            </p>
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-obsidian">Available Vehicles</h2>
            <Link to="/inventory" className="text-sm font-semibold text-deep-blue hover:underline">
              View all {totalModels} →
            </Link>
          </div>

          {preview.length === 0 ? (
            <p className="text-sm text-soft-gray mb-10">
              No vehicles in inventory yet.
              {isAdmin && ' Add one from the Admin Dashboard.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {preview.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onPurchase={handlePurchase}
                  purchasing={purchasingId === vehicle.id}
                />
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/inventory" className="btn-primary">
              Browse Full Inventory
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn-secondary">
                Go to Admin Dashboard
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="card p-5 relative overflow-hidden">
      <div className={`absolute top-0 left-0 h-1 w-full ${accent}`} />
      <p className="text-xs font-semibold text-soft-gray uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-extrabold text-obsidian">{value}</p>
    </div>
  );
}
