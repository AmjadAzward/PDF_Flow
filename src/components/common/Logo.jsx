import React from 'react';
import { PenTool } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ compact, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-primary text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-primary/20">
        <PenTool className="h-4 w-4" strokeWidth={2.1} />
      </span>
      <span className={cn('items-baseline gap-0.5', compact ? 'hidden sm:inline-flex' : 'inline-flex')}>
        <span className="text-[15px] font-bold tracking-tight">PDF</span>
        {' '}
        <span className="font-display text-xl italic leading-none text-primary dark:text-orange-400">Flow</span>
      </span>
    </span>
  );
}