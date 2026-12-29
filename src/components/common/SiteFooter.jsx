import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Lock, ShieldCheck } from 'lucide-react';
import Logo from '@/components/common/Logo';

const COLUMNS = [
  {
    title: 'Edit & Organize',
    links: [
      { label: 'Edit PDF', to: '/#upload' },
      { label: 'Merge PDF', to: '/merge' },
      { label: 'Split PDF', to: '/split' },
      { label: 'Rotate PDF', to: '/rotate' },
      { label: 'Watermark', to: '/watermark' },
      { label: 'Page Numbers', to: '/page-numbers' },
    ],
  },
  {
    title: 'Convert & Secure',
    links: [
      { label: 'Compress PDF', to: '/compress' },
      { label: 'Images to PDF', to: '/images-to-pdf' },
      { label: 'Scan to PDF', to: '/scan-to-pdf' },
      { label: 'Protect PDF', to: '/protect' },
      { label: 'PDF to Word', to: '/tools/pdf-to-word' },
      { label: 'OCR Text', to: '/tools/ocr' },
    ],
  },
  {
    title: 'Workspace',
    links: [
      { label: 'All PDF Tools', to: '/#quick-tools' },
      { label: 'Recent Drafts', to: '/drafts' },
      { label: 'Privacy Sanitizer', to: '/tools/sanitize' },
      { label: 'Privacy Policy', href: '/privacy.html' },
      { label: 'Account Login', to: '/login' },
    ],
  },
];

export default function SiteFooter() {
  const { pathname } = useLocation();
  if (['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname)) return null;

  if (pathname.startsWith('/editor/')) {
    return (
      <footer className="border-t border-border/60 bg-background px-5 py-2.5 text-center text-[11px] text-muted-foreground">
        <p className="inline-flex items-center gap-1.5">
          <Lock className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          Processed locally on your device &middot;{' '}
          <a className="underline underline-offset-2 transition-colors hover:text-foreground" href="/privacy.html">
            Privacy
          </a>
        </p>
      </footer>
    );
  }

  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-muted/25 dark:bg-card/35">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[42rem] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-3xl dark:bg-primary/[0.08]"
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-8 pt-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="PDF Flow home">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Edit, organize, convert and redact PDFs right in your browser. Fast, free, and designed around your privacy.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              Zero uploads &middot; 100% browser-local
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a
                          href={link.href}
                          className="group inline-flex items-center gap-1 transition-colors hover:text-foreground"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} PDF Flow. Built for private document workflows.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              No account required
            </span>
            <span className="text-border" aria-hidden="true">|</span>
            <a href="/privacy.html" className="transition-colors hover:text-foreground">
              Privacy &amp; document handling
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
