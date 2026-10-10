import React from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function SiteHeader() {
  const { isAdmin, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };
  return (
    <>
      <div className="absolute right-5 top-5 z-40 flex items-center gap-1 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        {isAdmin && <Link to="/admin" aria-label="Admin dashboard" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><ShieldCheck className="h-[18px] w-[18px]" /></Link>}
        {isAuthenticated ? <AlertDialog>
          <AlertDialogTrigger asChild><button type="button" aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogOut className="h-[18px] w-[18px]" /></button></AlertDialogTrigger>
          <AlertDialogContent className="max-w-sm rounded-2xl">
            <AlertDialogHeader>
              <div className="mb-2 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><LogOut className="h-5 w-5" /></div>
              <AlertDialogTitle>Log out of PdfFlow?</AlertDialogTitle>
              <AlertDialogDescription>You’ll need to enter your email and password to access your account again.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-2">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleLogout}>Log out</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog> : <Link to="/login" aria-label="Log in" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogIn className="h-[18px] w-[18px]" /></Link>}
      </div>
      <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
      </div>
    </>
  );
}
