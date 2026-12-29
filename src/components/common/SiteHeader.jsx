import React, { useState } from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import Logo from '@/components/common/Logo';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Files, LogOut, UserRound, Users } from 'lucide-react';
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
  const { isAdmin, isAuthenticated, logout } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-3">
          {isHome ? (
            <Link to="/" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="PDF Flow home">
              <Logo />
            </Link>
          ) : (
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3 text-sm font-medium shadow-sm transition-all hover:border-primary/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
              Home
            </Link>
          )}
          {!isHome && (
            <Link to="/" tabIndex={-1} aria-hidden="true" className="hidden rounded-lg sm:inline-flex">
              <Logo compact />
            </Link>
          )}
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
          {isHome && (
            <a
              href="#quick-tools"
              className="hidden h-9 items-center rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
            >
              All tools
            </a>
          )}
          <Link
            to="/drafts"
            title="Recent drafts"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-border/70 bg-card/80 px-3 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Files className="h-4 w-4 text-primary dark:text-orange-400" />
            <span className="sr-only sm:not-sr-only">Drafts</span>
          </Link>

          <ThemeToggle className="h-9 w-9 rounded-xl border border-border/70 bg-card/80 shadow-sm hover:border-primary/40 hover:bg-accent" />

          {isAuthenticated && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="My profile"
                    className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <UserRound className="h-[18px] w-[18px]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-2xl p-2 shadow-xl">
                  <DropdownMenuLabel className="flex items-center gap-3 py-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <UserRound className="h-4 w-4" />
                    </span>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {isAdmin ? 'Administrator' : 'Member'}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => navigate('/profile')} className="rounded-xl">
                    <UserRound /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate('/drafts')} className="rounded-xl">
                    <Files /> Recent drafts
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onSelect={() => navigate('/admin')} className="rounded-xl">
                      <Users /> Users
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => setLogoutOpen(true)} className="rounded-xl text-destructive focus:text-destructive">
                    <LogOut /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
                <AlertDialogContent className="max-w-sm rounded-2xl">
                  <AlertDialogHeader>
                    <div className="mb-2 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                      <LogOut className="h-5 w-5" />
                    </div>
                    <AlertDialogTitle>Log out of PdfFlow?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You’ll need to enter your email and password to access your account again.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="mt-2">
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleLogout}>Log out</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
