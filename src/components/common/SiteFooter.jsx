import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';

const toolLinks = [
  ['Merge PDFs', '/merge'],
  ['Split PDF', '/split'],
  ['Compress PDF', '/compress'],
  ['Watermark', '/watermark'],
  ['Page numbers', '/page-numbers'],
  ['Rotate PDF', '/rotate'],
];

export default function SiteFooter() {
  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-foreground text-background dark:bg-card dark:text-foreground dark:ring-1 dark:ring-white/10">
        <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.4fr_.6fr] lg:px-12 lg:py-12">
          <div>
            <Logo className="[&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
            <h2 className="mt-8 max-w-md font-display text-4xl leading-none sm:text-5xl">
              Documents in. <span className="italic text-primary">Done.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-background/55 dark:text-muted-foreground">
              A focused set of browser-based tools for editing and organizing everyday PDFs.
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-background/40 dark:text-muted-foreground">Tools</p>
            <nav className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm lg:grid-cols-1" aria-label="Footer tools">
              {toolLinks.map(([label, to]) => (
                <Link key={to} to={to} className="w-fit text-background/70 transition-colors hover:text-primary dark:text-muted-foreground dark:hover:text-primary">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 px-6 py-5 text-xs text-background/40 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12 dark:text-muted-foreground">
          <p>© {new Date().getFullYear()} PDF Editor</p>
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Built for fast, focused document work
          </p>
        </div>
      </div>
    </footer>
  );
}
