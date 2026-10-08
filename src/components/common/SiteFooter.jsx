import React from 'react';

export default function SiteFooter() {
  return (
    <footer className="border-t border-border/70 px-5 py-5 text-center text-xs text-muted-foreground dark:border-white/10">
      <p>© {new Date().getFullYear()} PDF Editor. All rights reserved.</p>
    </footer>
  );
}
