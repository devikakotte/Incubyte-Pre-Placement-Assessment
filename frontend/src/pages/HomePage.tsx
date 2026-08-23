import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Icon from '../components/Icon';
import { useEffect,useState } from 'react';
import { fetchVehicles } from '../services/vehicleService';
import { Vehicle } from '../types';
import VehicleCard from '../components/VehicleCard';

export default function HomePage(){
 const {isAuthenticated}=useAuth();const [featured,setFeatured]=useState<Vehicle[]>([]);
 useEffect(()=>{if(isAuthenticated)fetchVehicles().then(v=>setFeatured(v.slice(0,4))).catch(()=>{})},[isAuthenticated]);
 return <div className="page">
  <section className="relative min-h-[680px] overflow-hidden border-b border-[#263449]"><img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2200&q=90" alt="Premium car" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/80 to-[#0B1120]/20"/><div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] to-transparent"/>
   <div className="container-app relative flex min-h-[680px] items-center pb-16 pt-20"><div className="max-w-3xl"><span className="badge bg-blue-600/15 text-blue-300 border border-blue-500/20">PREMIUM AUTOMOTIVE MARKETPLACE</span><h1 className="mt-6 text-5xl font-black leading-[.98] tracking-tight sm:text-6xl lg:text-8xl">Find Your<br/><span className="text-blue-500">Dream Car.</span></h1><p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Explore a curated collection of quality vehicles at competitive prices, with real-time inventory and a seamless buying experience.</p><div className="mt-8 flex flex-wrap gap-3"><Link to={isAuthenticated?'/inventory':'/register'} className="btn-primary !px-7 !py-3.5">Browse Inventory <Icon name="arrow" size={17}/></Link><Link to="/categories" className="btn-outline !px-7 !py-3.5">Explore Categories</Link></div></div></div>
   <div className="container-app absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2"><div className="glass rounded-2xl p-3 shadow-glow"><div className="grid gap-2 md:grid-cols-4"><div className="flex items-center gap-3 rounded-xl bg-[#111827] px-4 py-3"><Icon name="search" className="text-blue-400"/><div><p className="text-[10px] uppercase text-slate-500">Search</p><p className="text-sm text-slate-300">Make or model</p></div></div><div className="rounded-xl bg-[#111827] px-4 py-3"><p className="text-[10px] uppercase text-slate-500">Category</p><p className="text-sm text-slate-300">All vehicles</p></div><div className="rounded-xl bg-[#111827] px-4 py-3"><p className="text-[10px] uppercase text-slate-500">Budget</p><p className="text-sm text-slate-300">Any price range</p></div><Link to="/inventory" className="btn-primary rounded-xl">Search Cars <Icon name="arrow" size={17}/></Link></div></div></div>
  </section>
  <section className="container-app pb-20 pt-36"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-blue-400">Curated collection</p><h2 className="mt-2 text-3xl font-black sm:text-4xl">Featured Vehicles</h2></div>{isAuthenticated&&<Link to="/inventory" className="text-sm font-semibold text-blue-400">View all →</Link>}</div>
   {isAuthenticated&&featured.length>0?<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map(v=><VehicleCard key={v.id} vehicle={v}/>)}</div>:<div className="mt-8 grid gap-5 md:grid-cols-3"><Feature icon="search" title="Smart Search" text="Find the right vehicle by make, model, category and price."/><Feature icon="check" title="Live Availability" text="See current stock and never purchase an unavailable vehicle."/><Feature icon="shopping" title="Simple Purchase" text="Secure, authenticated purchasing with instant inventory updates."/></div>}
  </section>
 </div>
}
function Feature({icon,title,text}:{icon:'search'|'check'|'shopping';title:string;text:string}){return <div className="card p-7"><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600/10 text-blue-400"><Icon name={icon}/></span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-400">{text}</p></div>}
