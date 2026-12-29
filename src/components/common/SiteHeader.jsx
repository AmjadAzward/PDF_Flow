import React, { useEffect, useState } from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';
import Logo from '@/components/common/Logo';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Files, LogOut, Menu, Search, UserRound, Users } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { cn } from '@/lib/utils';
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

const NAV_ITEMS = [
  { label: 'Tools', to: '/#quick-tools', match: (pathname, hash) => pathname === '/' && hash === '#quick-tools' },
  { label: 'Merge', to: '/merge', match: (pathname) => pathname === '/merge' },
  { label: 'Split', to: '/split', match: (pathname) => pathname === '/split' },
  { label: 'Compress', to: '/compress', match: (pathname) => pathname === '/compress' },
  { label: 'Drafts', to: '/drafts', match: (pathname) => pathname === '/drafts' },
];

export default function SiteHeader() {
  const { isAdmin, isAuthenticated, logout } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={cn(
          'mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl border px-3.5 transition-all duration-300 sm:px-4',
          scrolled
            ? 'border-border/80 bg-background/85 shadow-[0_12px_36px_-18px_hsl(var(--foreground)/0.22)] backdrop-blur-xl dark:bg-card/85 dark:shadow-[0_12px_36px_-18px_rgba(0,0,0,0.65)]'
            : 'border-border/60 bg-background/70 shadow-[0_4px_20px_-14px_hsl(var(--foreground)/0.14)] backdrop-blur-lg dark:bg-card/60 dark:shadow-none'
        )}
      >
        <Link
          to="/"
          className="shrink-0 rounded-xl p-1 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="PDF Flow home"
        >
          <Logo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 rounded-full border border-border/60 bg-muted/60 p-1 md:flex dark:bg-background/50"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname, hash);
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border/70 dark:bg-card dark:text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('pdfflow:open-command-palette'))}
            title="Search tools (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="sr-only lg:not-sr-only">Search</span>
            <kbd className="hidden rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground lg:inline">⌘K</kbd>
          </button>

          <ThemeToggle className="h-9 w-9 rounded-full border border-border/70 bg-card/70 text-foreground transition-colors hover:border-primary/40 hover:bg-accent" />

          {isAuthenticated && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="My profile"
                    className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <UserRound className="h-[18px] w-[18px]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={10} className="w-60 rounded-2xl p-2 shadow-xl">
                  <DropdownMenuLabel className="flex items-center gap-3 py-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary dark:text-orange-400">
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-card/70 text-foreground transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="w-52 rounded-2xl p-2 shadow-xl md:hidden">
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname, hash);
                return (
                  <DropdownMenuItem
                    key={item.label}
                    onSelect={() => navigate(item.to)}
                    className={cn('rounded-xl', active && 'bg-accent font-semibold text-foreground')}
                  >
                    {item.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
