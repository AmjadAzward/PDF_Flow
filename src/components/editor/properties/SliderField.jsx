import React from 'react';
import { Slider } from '@/components/ui/slider';

export default function SliderField({ label, value, min, max, step = 1, format = (v) => v, onChange, onCommit }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{format(value)}</span>
      </div>
      <Slider
        aria-label={label}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
        onValueCommit={() => onCommit?.()}
      />
    </div>
  );
}