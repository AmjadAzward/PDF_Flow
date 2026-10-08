import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-2xl border border-white/10 bg-foreground/95 px-3 text-background shadow-[0_18px_50px_-24px_hsl(var(--foreground)/0.8)] backdrop-blur-xl dark:bg-card/95 dark:text-foreground sm:px-4">
        <Link to="/" aria-label="PDF Editor home" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo className="[&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
        </Link>

        <span className="hidden h-6 w-px bg-white/15 sm:block" />

        <nav className="hidden items-center gap-1 text-xs font-medium text-background/65 dark:text-muted-foreground md:flex" aria-label="PDF tools">
          <Link className="rounded-lg px-3 py-2 transition-colors hover:bg-white/10 hover:text-background dark:hover:text-foreground" to="/merge">Merge</Link>
          <Link className="rounded-lg px-3 py-2 transition-colors hover:bg-white/10 hover:text-background dark:hover:text-foreground" to="/split">Split</Link>
          <Link className="rounded-lg px-3 py-2 transition-colors hover:bg-white/10 hover:text-background dark:hover:text-foreground" to="/compress">Compress</Link>
          <Link className="rounded-lg px-3 py-2 transition-colors hover:bg-white/10 hover:text-background dark:hover:text-foreground" to="/watermark">Watermark</Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-background/70 dark:text-muted-foreground sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.18)]" />
            Local &amp; private
          </span>
          <span className="h-6 w-px bg-white/15" />
          <ThemeToggle className="text-background/70 hover:bg-white/10 hover:text-background dark:text-muted-foreground dark:hover:text-foreground" />
        </div>
      </div>
    </header>
  );
}
