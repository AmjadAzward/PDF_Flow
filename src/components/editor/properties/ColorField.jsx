import React from 'react';
import { cn } from '@/lib/utils';

const DEFAULT_PRESETS = ['#111827', '#e5484d', '#1d4ed8', '#16a34a', '#f59e0b', '#ffffff'];

export default function ColorField({ label, value, onChange, onCommit, allowNone, presets = DEFAULT_PRESETS }) {
  const none = value === 'transparent';
  return (
    <div className="space-y-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {allowNone && (
          <button
            type="button"
            aria-label={`No ${label.toLowerCase()}`}
            aria-pressed={none}
            onClick={() => onChange('transparent')}
            className={cn('relative h-7 w-7 overflow-hidden rounded-full border bg-card transition', none && 'ring-2 ring-primary ring-offset-2 ring-offset-card')}
          >
            <span className="absolute left-1/2 top-1/2 h-px w-8 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-destructive" />
          </button>
        )}
        {presets.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            aria-pressed={value === c}
            onClick={() => onChange(c)}
            className={cn('h-7 w-7 rounded-full border border-black/10 transition hover:scale-110', value === c && 'ring-2 ring-primary ring-offset-2 ring-offset-card')}
            style={{ background: c }}
          />
        ))}
        <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border bg-[conic-gradient(from_0deg,#ef4444,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#ef4444)]" title="Custom color">
          <input
            type="color"
            aria-label={`Custom ${label.toLowerCase()}`}
            className="absolute inset-0 cursor-pointer opacity-0"
            value={none ? '#ffffff' : value}
            onChange={(e) => onChange(e.target.value, true)}
            onBlur={onCommit}
          />
        </label>
      </div>
    </div>
  );
}