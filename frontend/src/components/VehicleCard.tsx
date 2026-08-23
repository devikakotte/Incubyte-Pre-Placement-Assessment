import { Link } from 'react-router-dom';
import { Vehicle } from '../types';
import Icon from './Icon';

const fallbackImages = [
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=900&q=80'
];
export const vehicleImage = (v:Vehicle) => v.imageUrl || fallbackImages[v.id % fallbackImages.length];

export default function VehicleCard({vehicle,onPurchase,purchasing=false}:{vehicle:Vehicle;onPurchase?:(v:Vehicle)=>void;purchasing?:boolean}) {
  const stock = vehicle.quantity;
  return <article className="group overflow-hidden rounded-2xl border border-[#263449] bg-[#172033] transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-glow">
    <Link to={`/vehicles/${vehicle.id}`} className="block">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#111827]">
        <img src={vehicleImage(vehicle)} alt={`${vehicle.make} ${vehicle.model}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/70 via-transparent to-transparent"/>
        <span className={`absolute left-4 top-4 ${stock===0?'badge-danger':stock<=2?'badge-warning':'badge-success'}`}>{stock===0?'Out of Stock':stock<=2?`Only ${stock} left`:'In Stock'}</span>
        <span className="absolute bottom-3 left-4 badge bg-black/50 text-white backdrop-blur">{vehicle.category}</span>
      </div>
    </Link>
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-medium text-slate-400">{vehicle.year || 'New arrival'} • {vehicle.make}</p><h3 className="mt-1 text-lg font-bold text-white">{vehicle.model}</h3></div>
        <p className="text-lg font-black text-white">₹{Math.round(vehicle.price).toLocaleString('en-IN')}</p>
      </div>
      <div className="mt-4 flex items-center gap-4 border-t border-[#263449] pt-4 text-xs text-slate-400">
        <span>{vehicle.fuelType || 'Petrol'}</span><span>{vehicle.mileage ? `${Math.round(vehicle.mileage).toLocaleString()} km` : '—'}</span><span>{vehicle.transmission || 'Automatic'}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link to={`/vehicles/${vehicle.id}`} className="btn-secondary !py-2.5"><Icon name="eye" size={16}/> Details</Link>
        {onPurchase && <button className="btn-primary !py-2.5" disabled={stock===0||purchasing} onClick={()=>onPurchase(vehicle)}><Icon name="shopping" size={16}/>{purchasing?'Processing':'Purchase'}</button>}
      </div>
    </div>
  </article>
}
