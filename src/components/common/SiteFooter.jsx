import React from 'react';
import { useLocation } from 'react-router-dom';

export default function SiteFooter() {
  const { pathname } = useLocation();
  if (['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname)) return null;
  return (
    <footer className="border-t border-border/70 px-5 py-5 text-center text-xs text-muted-foreground dark:border-white/10">
      <p>© {new Date().getFullYear()} PdfFlow. <a className="underline" href="/privacy.html">Privacy and document handling</a></p>
    </footer>
  );
}
