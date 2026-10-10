import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-2.5 sm:px-5">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link to="/" aria-label="PDF Editor home" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo compact className="text-foreground [&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
        </Link>
        <ThemeToggle className="text-muted-foreground hover:bg-muted hover:text-foreground" />
      </div>
    </header>
  );
}
