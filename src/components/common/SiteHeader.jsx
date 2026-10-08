import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" aria-label="PDF Editor home"><Logo /></Link>
        <nav className="flex items-center gap-1">
          <ThemeToggle className="ml-1" />
        </nav>
      </div>
    </header>
  );
}