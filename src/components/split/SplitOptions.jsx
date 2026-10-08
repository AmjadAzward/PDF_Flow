import React from 'react';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

const MODES = [
  { id: 'ranges', title: 'Split by ranges', desc: 'Each page or range becomes its own PDF.' },
  { id: 'extract', title: 'Extract pages', desc: 'Selected pages combined into one PDF.' },
  { id: 'every', title: 'Every X pages', desc: 'Split into equal chunks.' },
];

export default function SplitOptions({ mode, setMode, ranges, setRanges, every, setEvery, pageCount, error }) {
  return (
    <div className="space-y-4">
      <RadioGroup value={mode} onValueChange={setMode} className="grid gap-2 sm:grid-cols-3">
        {MODES.map((m) => (
          <label
            key={m.id}
            className={cn('flex cursor-pointer gap-3 rounded-xl border bg-card p-3.5 transition-colors', mode === m.id && 'border-primary bg-primary/5')}
          >
            <RadioGroupItem value={m.id} className="mt-0.5" />
            <span>
              <span className="block text-sm font-medium">{m.title}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{m.desc}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      {mode === 'every' ? (
        <div className="space-y-1.5">
          <label htmlFor="every" className="text-xs text-muted-foreground">Pages per file</label>
          <Input id="every" type="number" min={1} max={pageCount} value={every} onChange={(e) => setEvery(e.target.value)} className="h-10" />
        </div>
      ) : (
        <div className="space-y-1.5">
          <label htmlFor="ranges" className="text-xs text-muted-foreground">Pages (1–{pageCount})</label>
          <Input id="ranges" placeholder="e.g. 1-3, 5, 7-10" value={ranges} onChange={(e) => setRanges(e.target.value)} className="h-10" />
        </div>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}