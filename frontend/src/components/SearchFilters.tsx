import { useState, type FormEvent } from 'react';
import { SearchFilters as Filters } from '../types';
import Icon from './Icon';

const empty:Filters={make:'',model:'',category:'',minPrice:undefined,maxPrice:undefined,availability:undefined,sortBy:'createdAt',sortOrder:'desc'};
export default function SearchFilters({onSearch,onClear,loading}:{onSearch:(f:Filters)=>void;onClear:()=>void;loading?:boolean}) {
 const [filters,setFilters]=useState<Filters>(empty); const set=(k:keyof Filters,v:Filters[typeof k])=>setFilters(p=>({...p,[k]:v}));
 const submit=(e:FormEvent)=>{e.preventDefault();onSearch(filters)}; const clear=()=>{setFilters(empty);onClear()};
 return <form onSubmit={submit} className="card p-4 sm:p-5">
   <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600/15 text-blue-400"><Icon name="filter" size={16}/></span> Refine your search</div>
   <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
    <label className="xl:col-span-2 relative"><span className="sr-only">Search make or model</span><Icon name="search" size={17} className="absolute left-3 top-3.5 text-slate-500"/><input className="input-field pl-10" placeholder="Make or model" value={filters.make||''} onChange={e=>{set('make',e.target.value);set('model',e.target.value)}}/></label>
    <input className="input-field" placeholder="Model" value={filters.model||''} onChange={e=>set('model',e.target.value)}/>
    <select className="select-field" value={filters.category||''} onChange={e=>set('category',e.target.value)}><option value="">All categories</option>{['SUV','Sedan','Hatchback','Coupe','Truck','Van','Convertible'].map(x=><option key={x}>{x}</option>)}</select>
    <input className="input-field" type="number" min="0" placeholder="Min price" value={filters.minPrice??''} onChange={e=>set('minPrice',e.target.value?Number(e.target.value):undefined)}/>
    <input className="input-field" type="number" min="0" placeholder="Max price" value={filters.maxPrice??''} onChange={e=>set('maxPrice',e.target.value?Number(e.target.value):undefined)}/>
    <select className="select-field" value={filters.availability||''} onChange={e=>set('availability',(e.target.value||undefined) as Filters['availability'])}><option value="">Any availability</option><option value="inStock">In stock</option><option value="outOfStock">Out of stock</option></select>
    <select className="select-field" value={`${filters.sortBy}-${filters.sortOrder}`} onChange={e=>{const [sortBy,sortOrder]=e.target.value.split('-');set('sortBy',sortBy as Filters['sortBy']);set('sortOrder',sortOrder as Filters['sortOrder'])}}><option value="createdAt-desc">Newest first</option><option value="price-asc">Price: Low to high</option><option value="price-desc">Price: High to low</option></select>
    <div className="flex gap-2 md:col-span-2 xl:col-span-2"><button className="btn-primary flex-1" disabled={loading}><Icon name="search" size={17}/>{loading?'Searching…':'Search Cars'}</button><button type="button" className="btn-outline" onClick={clear} disabled={loading}>Clear</button></div>
   </div>
 </form>
}
