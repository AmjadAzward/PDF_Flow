import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Logo from '@/components/common/Logo';

export default function SiteFooter() {
  const { pathname } = useLocation();
  if (['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname)) return null;
  return (
    <footer className="border-t border-border/70 bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-muted-foreground sm:flex-row">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Link to="/" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            All PDFs stay locally on your device.
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link to="/merge" className="transition-colors hover:text-foreground">Merge</Link>
          <Link to="/split" className="transition-colors hover:text-foreground">Split</Link>
          <Link to="/compress" className="transition-colors hover:text-foreground">Compress</Link>
          <Link to="/drafts" className="transition-colors hover:text-foreground">Drafts</Link>
          <a className="transition-colors hover:text-foreground" href="/privacy.html">Privacy</a>
        </nav>

        <p>© {new Date().getFullYear()} PdfFlow</p>
      </div>
    </footer>
  );
}
