import React from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SiteHeader() {
  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-primary bg-primary p-1 shadow-xl shadow-primary/30">
      <ThemeToggle className="text-white hover:bg-white/15 hover:text-white" />
    </div>
  );
}
