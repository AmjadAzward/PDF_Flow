import React from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function SiteHeader() {
  const { isAdmin, isAuthenticated, plan, logout } = useAuth();
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-1 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/30">
      {isAdmin && <Link to="/admin" aria-label="Admin dashboard" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><ShieldCheck className="h-[18px] w-[18px]" /></Link>}
      {isAuthenticated ? <><span className="hidden px-2 text-[10px] font-bold uppercase tracking-wider text-white/85 sm:inline">{isAdmin ? 'Admin' : plan}</span><button type="button" onClick={logout} aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogOut className="h-[18px] w-[18px]" /></button></> : <Link to="/login" aria-label="Log in" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogIn className="h-[18px] w-[18px]" /></Link>}
      <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
    </div>
  );
}
