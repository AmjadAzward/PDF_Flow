import React from 'react';
import { cn } from '@/lib/utils';

export default function SegmentButton({ label, icon: Icon, active, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'grid h-8 flex-1 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground',
        active && 'bg-card text-foreground shadow-sm ring-1 ring-border'
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}