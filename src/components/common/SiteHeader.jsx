import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid } from 'lucide-react';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  const location = useLocation();
  const homeActive = location.pathname === '/' && location.hash !== '#quick-tools';
  const toolsActive = location.hash === '#quick-tools';
  const linkClass = (active) => `inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-colors sm:text-[13px] ${active ? 'bg-primary text-white shadow-sm' : 'text-background/65 hover:bg-white/10 hover:text-background dark:text-muted-foreground dark:hover:text-foreground'}`;

  return (
    <header className="sticky top-0 z-30 px-3 pt-2.5 sm:px-5">
      <div className="mx-auto flex h-12 w-fit max-w-full items-center gap-2 rounded-xl border border-white/10 bg-foreground/95 px-2.5 text-background shadow-[0_18px_50px_-24px_hsl(var(--foreground)/0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-card/95 dark:text-foreground dark:shadow-none sm:px-3">
        <Link to="/" aria-label="PDF Editor home" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo compact className="[&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
        </Link>
        <span className="h-6 w-px bg-white/15" />
        <nav className="flex items-center gap-1" aria-label="Main navigation">
          <Link to="/" className={linkClass(homeActive)} aria-current={homeActive ? 'page' : undefined}><Home className="h-3.5 w-3.5" /> Home</Link>
          <a href="#quick-tools" className={linkClass(toolsActive)} aria-current={toolsActive ? 'page' : undefined}><LayoutGrid className="h-3.5 w-3.5" /> Quick Tools</a>
        </nav>
        <span className="h-6 w-px bg-white/15" />
        <ThemeToggle className="text-background/70 hover:bg-white/10 hover:text-background dark:text-muted-foreground dark:hover:text-foreground" />
      </div>
    </header>
  );
}
