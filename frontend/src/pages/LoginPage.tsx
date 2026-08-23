import { useState, type FormEvent } from 'react';
import { Link,useLocation,useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '../services/api';
import { UserRole } from '../types';
import Icon from '../components/Icon';

export default function LoginPage(){
 const {login,loading}=useAuth();const nav=useNavigate();const loc=useLocation();const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [role,setRole]=useState<UserRole>('CUSTOMER');const [error,setError]=useState('');
 const from=(loc.state as {from?:{pathname:string}})?.from?.pathname;
 async function submit(e:FormEvent){e.preventDefault();setError('');try{await login(email,password,role);nav(role==='ADMIN'?'/admin':from||'/inventory',{replace:true})}catch(err){setError(extractErrorMessage(err))}}
 return <AuthShell title="Welcome back" subtitle="Sign in to access your AutoDrive account." image="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85">
  <form onSubmit={submit} className="space-y-5">
   {error&&<div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
   <RolePicker role={role} setRole={setRole}/>
   <Field label="Email" value={email} set={setEmail} type="email" placeholder="you@example.com"/>
   <Field label="Password" value={password} set={setPassword} type="password" placeholder="••••••••"/>
   <div className="flex justify-end"><button type="button" className="text-xs font-semibold text-blue-400 hover:text-blue-300">Forgot password?</button></div>
   <button className="btn-primary w-full" disabled={loading}>{loading?'Signing in…':`Sign in as ${role==='ADMIN'?'Admin':'Customer'}`}<Icon name="arrow" size={17}/></button>
  </form>
  <p className="mt-6 text-center text-sm text-slate-400">Don&apos;t have an account? <Link to="/register" className="font-semibold text-blue-400">Create one</Link></p>
 </AuthShell>
}
function Field({label,value,set,type='text',placeholder}:{label:string;value:string;set:(v:string)=>void;type?:string;placeholder:string}){return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-400">{label}</span><input required className="input-field" type={type} value={value} onChange={e=>set(e.target.value)} placeholder={placeholder}/></label>}
export function RolePicker({role,setRole}:{role:UserRole;setRole:(r:UserRole)=>void}){return <div><span className="mb-2 block text-xs font-semibold text-slate-400">Account role</span><div className="grid grid-cols-2 gap-2">{(['CUSTOMER','ADMIN'] as UserRole[]).map(r=><button type="button" key={r} onClick={()=>setRole(r)} className={`rounded-xl border px-3 py-3 text-left transition ${role===r?'border-blue-500 bg-blue-500/10':'border-[#263449] bg-[#111827]'}`}><span className="block text-sm font-bold">{r==='ADMIN'?'Admin':'Customer'}</span><span className="mt-1 block text-[11px] text-slate-500">{r==='ADMIN'?'Manage inventory':'Browse & purchase'}</span></button>)}</div></div>}
function AuthShell({title,subtitle,image,children}:{title:string;subtitle:string;image:string;children:React.ReactNode}){return <div className="min-h-[calc(100vh-72px)] bg-[#0B1120] p-4 sm:p-8"><div className="mx-auto grid min-h-[calc(100vh-136px)] max-w-6xl overflow-hidden rounded-3xl border border-[#263449] bg-[#111827] lg:grid-cols-2"><div className="relative hidden min-h-[650px] lg:block"><img src={image} className="absolute inset-0 h-full w-full object-cover" alt="Premium car"/><div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/20 to-blue-900/10"/><div className="absolute bottom-10 left-10 right-10"><span className="badge bg-blue-600 text-white">AUTODRIVE</span><h2 className="mt-4 text-4xl font-black">Drive something<br/><span className="text-blue-400">extraordinary.</span></h2></div></div><div className="flex items-center p-7 sm:p-12"><div className="w-full max-w-md mx-auto"><Link to="/" className="text-sm font-bold text-blue-400">← Back to AutoDrive</Link><h1 className="mt-8 text-3xl font-black">{title}</h1><p className="mt-2 mb-8 text-sm text-slate-400">{subtitle}</p>{children}</div></div></div></div>}
