import React, { useState } from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, UserRound, Users } from 'lucide-react';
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
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function SiteHeader() {
  const { isAdmin, isAuthenticated, logout, user } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };
  return (
    <>
      <div className="absolute right-5 top-5 z-40 flex items-center gap-1 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        {isAuthenticated ? <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button type="button" aria-label="My profile" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><UserRound className="h-[18px] w-[18px]" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-xl p-2">
              <DropdownMenuLabel className="flex items-center gap-3 py-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{isAdmin ? 'Administrator' : 'User'}</span>
                  <span className="block truncate text-sm font-semibold" title={user?.email}>{user?.email || 'Signed-in account'}</span>
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate('/profile')} className="rounded-lg"><UserRound /> Profile</DropdownMenuItem>
              {isAdmin && <DropdownMenuItem onSelect={() => navigate('/admin')} className="rounded-lg"><Users /> Users</DropdownMenuItem>}
              <DropdownMenuItem onSelect={() => setLogoutOpen(true)} className="rounded-lg text-destructive focus:text-destructive"><LogOut /> Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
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
          </AlertDialog>
        </> : <Link to="/login" aria-label="Log in" className="grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/15"><LogIn className="h-[18px] w-[18px]" /></Link>}
      </div>
      <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/25">
        <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
      </div>
    </>
  );
}
