import { api } from './api';
import { ApiSuccess, Order, Purchase, SearchFilters, Vehicle, VehicleFormInput } from '../types';

export async function fetchVehicles(): Promise<Vehicle[]> {
  const res = await api.get<ApiSuccess<{ vehicles: Vehicle[] }>>('/vehicles');
  return res.data.data.vehicles;
}

export async function getVehicleRequest(id: number): Promise<Vehicle> {
  const res = await api.get<ApiSuccess<{ vehicle: Vehicle }>>(`/vehicles/${id}`);
  return res.data.data.vehicle;
}

export async function searchVehiclesRequest(filters: SearchFilters): Promise<Vehicle[]> {
  const params: Record<string, string | number> = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params[key] = value as string | number;
  });
  const res = await api.get<ApiSuccess<{ vehicles: Vehicle[] }>>('/vehicles/search', { params });
  return res.data.data.vehicles;
}

export async function createVehicleRequest(input: VehicleFormInput): Promise<Vehicle> {
  const res = await api.post<ApiSuccess<{ vehicle: Vehicle }>>('/vehicles', input);
  return res.data.data.vehicle;
}

export async function updateVehicleRequest(id: number, input: Partial<VehicleFormInput>): Promise<Vehicle> {
  const res = await api.put<ApiSuccess<{ vehicle: Vehicle }>>(`/vehicles/${id}`, input);
  return res.data.data.vehicle;
}

export async function deleteVehicleRequest(id: number): Promise<void> {
  await api.delete(`/vehicles/${id}`);
}

export async function purchaseVehicleRequest(id: number): Promise<{ purchase: Purchase; vehicle: Vehicle }> {
  const res = await api.post<ApiSuccess<{ purchase: Purchase; vehicle: Vehicle }>>(`/vehicles/${id}/purchase`);
  return res.data.data;
}

export async function restockVehicleRequest(id: number, quantity: number): Promise<Vehicle> {
  const res = await api.post<ApiSuccess<{ vehicle: Vehicle }>>(`/vehicles/${id}/restock`, { quantity });
  return res.data.data.vehicle;
}

export async function fetchOrders(): Promise<Order[]> {
  const res = await api.get<ApiSuccess<{ orders: Order[] }>>('/purchases');
  return res.data.data.orders;
}
