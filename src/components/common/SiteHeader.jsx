import React from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function SiteHeader() {
  const { isAdmin, isAuthenticated, logout } = useAuth();
  const confirmLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) logout();
  };
  return (
    <>
      <div className="absolute right-5 top-5 z-40 flex items-center gap-1 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        {isAdmin && <Link to="/admin" aria-label="Admin dashboard" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><ShieldCheck className="h-[18px] w-[18px]" /></Link>}
        {isAuthenticated ? <button type="button" onClick={confirmLogout} aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogOut className="h-[18px] w-[18px]" /></button> : <Link to="/login" aria-label="Log in" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogIn className="h-[18px] w-[18px]" /></Link>}
      </div>
      <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
      </div>
    </>
  );
}
