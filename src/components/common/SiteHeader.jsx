import React from 'react';
import { Link } from 'react-router-dom';
import { Combine, FileImage, FileMinus2, Files, GripVertical, Hash, LockKeyhole, Menu, Minimize2, PenLine, PencilLine, RotateCw, Scissors, Stamp } from 'lucide-react';
import Logo from '@/components/common/Logo';
import ThemeToggle from '@/components/common/ThemeToggle';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const tools = [
  { label: 'Edit', mobileLabel: 'Edit PDF', to: '/', icon: PencilLine },
  { label: 'Merge', to: '/merge', icon: Combine },
  { label: 'Split', to: '/split', icon: Scissors },
  { label: 'Sign', to: '/?tool=signature', icon: PenLine },
  { label: 'Compress', to: '/compress', icon: Minimize2 },
  { label: 'Watermark', to: '/watermark', icon: Stamp },
  { label: 'Page Numbers', to: '/page-numbers', icon: Hash },
  { label: 'Rotate', to: '/rotate', icon: RotateCw },
];

const moreTools = [
  { label: 'Images to PDF', to: '/images-to-pdf', icon: FileImage },
  { label: 'Extract Pages', to: '/extract-pages', icon: Files },
  { label: 'Delete Pages', to: '/delete-pages', icon: FileMinus2 },
  { label: 'Reorder Pages', to: '/reorder-pages', icon: GripVertical },
  { label: 'Protect PDF', to: '/protect', icon: LockKeyhole },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-14 max-w-[95rem] items-center gap-2 rounded-2xl border border-white/10 bg-foreground/95 px-3 text-background shadow-[0_18px_50px_-24px_hsl(var(--foreground)/0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-card/95 dark:text-foreground dark:shadow-none sm:px-4">
        <Link to="/" aria-label="PDF Editor home" className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo className="[&>span:first-child]:bg-primary [&>span:first-child]:text-white" />
        </Link>

        <span className="hidden h-6 w-px bg-white/15 sm:block" />

        <nav className="hidden min-w-0 items-center gap-1 text-xs font-medium text-background/65 dark:text-muted-foreground xl:flex 2xl:gap-1.5 2xl:text-[13px]" aria-label="PDF tools">
          {[...tools, ...moreTools].map(({ label, to }) => (
            <Link key={label} className="whitespace-nowrap rounded-lg px-2 py-2 transition-colors hover:bg-white/10 hover:text-background dark:hover:text-foreground 2xl:px-2.5" to={to}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-background/70 transition-colors hover:bg-white/10 hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary xl:hidden dark:text-muted-foreground dark:hover:text-foreground">
                <Menu className="h-4 w-4" /> Tools
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[80vh] w-52 overflow-y-auto rounded-xl p-1.5">
              {[...tools, ...moreTools].map(({ label, mobileLabel, to, icon: Icon }) => (
                <DropdownMenuItem key={label} asChild className="cursor-pointer rounded-lg px-3 py-2.5">
                  <Link to={to}><Icon /> {mobileLabel || label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle className="text-background/70 hover:bg-white/10 hover:text-background dark:text-muted-foreground dark:hover:text-foreground" />
        </div>
      </div>
    </header>
  );
}
