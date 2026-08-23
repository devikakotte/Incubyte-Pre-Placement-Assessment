import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Icon from './Icon';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const links = [
    {to:'/', label:'Home'},
    ...(isAuthenticated ? [{to:'/inventory',label:'Inventory'}] : []),
    ...(isAuthenticated ? [{to:'/inventory?focus=search',label:'Search'}] : []),
    {to:'/categories',label:'Categories'},
    {to:'/about',label:'About'}
  ];
  const active = (to:string) => location.pathname === to.split('?')[0];
  return (
    <header className="sticky top-0 z-50 border-b border-[#263449] bg-[#0B1120]/90 backdrop-blur-xl">
      <nav className="container-app flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-3" onClick={()=>setOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#2563EB] shadow-lg shadow-blue-900/30"><Icon name="car" size={22}/></span>
          <span className="text-lg font-black tracking-tight">Auto<span className="text-[#2563EB]">Drive</span></span>
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {links.map(l=><Link key={l.to} to={l.to} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active(l.to)?'bg-white/8 text-white':'text-slate-400 hover:text-white'}`}>{l.label}</Link>)}
          {isAdmin && <Link to="/admin" className={`ml-2 rounded-lg px-3 py-2 text-sm font-semibold ${active('/admin')?'bg-blue-600/15 text-blue-400':'text-slate-400 hover:text-white'}`}>Admin</Link>}
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated ? <>
            <button className="hidden h-10 w-10 place-items-center rounded-full border border-[#263449] text-slate-400 hover:text-white sm:grid"><Icon name="bell" size={18}/></button>
            <Link to="/profile" className="hidden items-center gap-2 rounded-full border border-[#263449] bg-[#111827] py-1.5 pl-1.5 pr-3 sm:flex">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-300">{user?.name?.charAt(0).toUpperCase()}</span>
              <span className="text-xs font-semibold text-slate-200">{user?.name}</span>
            </Link>
            <button onClick={()=>{logout();navigate('/login')}} className="hidden btn-secondary !px-3 !py-2 md:inline-flex"><Icon name="logout" size={16}/><span className="hidden xl:inline">Logout</span></button>
          </> : <>
            <Link to="/login" className="hidden btn-ghost sm:inline-flex">Login</Link>
            <Link to="/register" className="btn-primary !px-4">Get Started</Link>
          </>}
          <button className="grid h-10 w-10 place-items-center rounded-lg border border-[#263449] lg:hidden" onClick={()=>setOpen(v=>!v)}><Icon name={open?'x':'menu'}/></button>
        </div>
      </nav>
      {open && <div className="border-t border-[#263449] bg-[#0B1120] px-5 py-4 lg:hidden">
        <div className="container-app flex flex-col gap-1">
          {links.map(l=><Link key={l.to} to={l.to} onClick={()=>setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/5">{l.label}</Link>)}
          {isAdmin && <Link to="/admin" onClick={()=>setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-blue-400">Admin Dashboard</Link>}
          {isAuthenticated && <button onClick={()=>{logout();navigate('/login');setOpen(false)}} className="mt-2 rounded-lg px-3 py-3 text-left text-sm text-red-400 hover:bg-red-500/5">Logout</button>}
        </div>
      </div>}
    </header>
  );
}
