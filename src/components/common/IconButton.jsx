import React from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export default function IconButton({ label, icon: Icon, onClick, active, disabled, soon, shortcut, side = 'bottom', className }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          aria-disabled={soon || undefined}
          disabled={disabled}
          onClick={soon ? undefined : onClick}
          className={cn(
            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150',
            'hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'disabled:pointer-events-none disabled:opacity-35',
            active && 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
            soon && 'cursor-not-allowed opacity-35 hover:bg-transparent hover:text-muted-foreground',
            className
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent side={side} className="text-xs">
        {label}
        {shortcut && <span className="ml-2 opacity-60">{shortcut}</span>}
      </TooltipContent>
    </Tooltip>
  );
}