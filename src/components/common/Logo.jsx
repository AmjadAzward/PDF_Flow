import React from 'react';
import { PenTool } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ compact, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-foreground text-background">
        <PenTool className="h-4 w-4" strokeWidth={2} />
      </span>
      <span className={cn('items-baseline gap-1', compact ? 'hidden sm:inline-flex' : 'inline-flex')}>
        <span className="text-[15px] font-semibold tracking-tight">PDF</span>
        <span className="font-display text-lg italic leading-none">Editor</span>
      </span>
    </span>
  );
}