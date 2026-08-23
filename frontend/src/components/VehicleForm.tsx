import { useState, type FormEvent } from 'react';
import { Vehicle, VehicleFormInput } from '../types';
import Icon from './Icon';

const categories=['SUV','Sedan','Hatchback','Coupe','Truck','Van','Convertible'];
export default function VehicleForm({initial,onSubmit,onCancel,submitLabel='Add Vehicle'}:{initial?:Vehicle|null;onSubmit:(i:VehicleFormInput)=>Promise<void>;onCancel?:()=>void;submitLabel?:string}) {
 const [f,setF]=useState<VehicleFormInput>({make:initial?.make||'',model:initial?.model||'',category:initial?.category||'SUV',price:initial?.price||0,quantity:initial?.quantity||0,year:initial?.year||undefined,fuelType:initial?.fuelType||'',transmission:initial?.transmission||'',mileage:initial?.mileage||undefined,engine:initial?.engine||'',seatingCapacity:initial?.seatingCapacity||undefined,imageUrl:initial?.imageUrl||'',description:initial?.description||''});
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const update=(k:keyof VehicleFormInput,v:unknown)=>setF(p=>({...p,[k]:v}));
 async function submit(e:FormEvent){e.preventDefault();setError('');if(!f.make.trim()||!f.model.trim()||!f.category){setError('Make, model and category are required.');return}if(f.price<=0){setError('Price must be greater than zero.');return}if(!Number.isInteger(f.quantity)||f.quantity<0){setError('Quantity must be a non-negative whole number.');return}setBusy(true);try{await onSubmit({...f,year:f.year||undefined,mileage:f.mileage||undefined,seatingCapacity:f.seatingCapacity||undefined})}catch(err){setError(err instanceof Error?err.message:'Unable to save vehicle.')}finally{setBusy(false)}}
 return <form onSubmit={submit} className="space-y-6">
  {error&&<div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
  <div><p className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-400">Core information</p><div className="grid gap-4 md:grid-cols-2">
   {(['make','model'] as const).map(k=><label key={k}><span className="mb-1.5 block text-xs font-semibold text-slate-400">{k==='make'?'Make':'Model'}</span><input className="input-field" value={f[k] as string} onChange={e=>update(k,e.target.value)} placeholder={k==='make'?'Toyota':'Fortuner'}/></label>)}
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Category</span><select className="select-field" value={f.category} onChange={e=>update('category',e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Price (₹)</span><input className="input-field" type="number" min="1" value={f.price||''} onChange={e=>update('price',Number(e.target.value))}/></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Quantity</span><input className="input-field" type="number" min="0" value={f.quantity} onChange={e=>update('quantity',Number(e.target.value))}/></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Year</span><input className="input-field" type="number" min="1900" max="2100" value={f.year||''} onChange={e=>update('year',e.target.value?Number(e.target.value):undefined)}/></label>
  </div></div>
  <div><p className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-400">Specifications</p><div className="grid gap-4 md:grid-cols-2">
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Fuel Type</span><select className="select-field" value={f.fuelType} onChange={e=>update('fuelType',e.target.value)}><option value="">Select</option>{['Petrol','Diesel','Hybrid','Electric','CNG'].map(x=><option key={x}>{x}</option>)}</select></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Transmission</span><select className="select-field" value={f.transmission} onChange={e=>update('transmission',e.target.value)}><option value="">Select</option><option>Automatic</option><option>Manual</option><option>CVT</option></select></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Mileage (km)</span><input className="input-field" type="number" min="0" value={f.mileage||''} onChange={e=>update('mileage',e.target.value?Number(e.target.value):undefined)}/></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Engine</span><input className="input-field" value={f.engine} onChange={e=>update('engine',e.target.value)} placeholder="2.8L Turbo"/></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Seating Capacity</span><input className="input-field" type="number" min="1" value={f.seatingCapacity||''} onChange={e=>update('seatingCapacity',e.target.value?Number(e.target.value):undefined)}/></label>
   <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Vehicle Image URL</span><input className="input-field" value={f.imageUrl} onChange={e=>update('imageUrl',e.target.value)} placeholder="https://..."/></label>
  </div></div>
  <label><span className="mb-1.5 block text-xs font-semibold text-slate-400">Description</span><textarea className="input-field min-h-28 resize-y" value={f.description} onChange={e=>update('description',e.target.value)} placeholder="Describe the vehicle…"/></label>
  <div className="flex justify-end gap-3 border-t border-[#263449] pt-5">{onCancel&&<button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}<button className="btn-primary" disabled={busy}><Icon name="check" size={17}/>{busy?'Saving…':submitLabel}</button></div>
 </form>
}
