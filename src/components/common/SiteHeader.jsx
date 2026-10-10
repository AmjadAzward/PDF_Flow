import React from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-xl border bg-card p-1 shadow-lg shadow-black/10 dark:border-white/10 dark:shadow-none">
      <ThemeToggle className="text-muted-foreground hover:bg-muted hover:text-foreground" />
    </div>
  );
}
