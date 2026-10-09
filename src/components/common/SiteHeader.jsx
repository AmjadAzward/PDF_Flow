import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-2.5 sm:px-5">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link to="/" aria-label="PDF Editor home" className="flex h-12 shrink-0 items-center rounded-xl border border-white/10 bg-foreground/95 px-3 text-background shadow-[0_18px_50px_-24px_hsl(var(--foreground)/0.8)] backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/10 dark:bg-card/95 dark:text-foreground dark:shadow-none sm:px-4">
          <Logo compact className="[&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
        </Link>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-foreground/95 text-background shadow-[0_18px_50px_-24px_hsl(var(--foreground)/0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-card/95 dark:text-foreground dark:shadow-none">
          <ThemeToggle className="text-background/70 hover:bg-white/10 hover:text-background dark:text-muted-foreground dark:hover:text-foreground" />
        </div>
      </div>
    </header>
  );
}
