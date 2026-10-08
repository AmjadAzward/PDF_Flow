import React from 'react';
import { MousePointerClick } from 'lucide-react';

const SHORTCUTS = [
  ['Undo', 'Ctrl Z'],
  ['Redo', 'Ctrl Y'],
  ['Delete selected', 'Del'],
  ['Duplicate', 'Ctrl D'],
  ['Download', 'Ctrl S'],
  ['Zoom in / out', 'Ctrl + / −'],
  ['Deselect', 'Esc'],
];

export default function PanelEmptyState({ page, index, total }) {
  return (
    <div className="flex h-full flex-col px-5 py-6">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-muted text-muted-foreground">
        <MousePointerClick className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-sm font-semibold">Nothing selected</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        Pick a tool to start adding content, or click an element on the page to edit it.
      </p>
      {page && (
        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl border p-3 text-xs">
          <div><dt className="text-muted-foreground">Page</dt><dd className="mt-0.5 font-medium tabular-nums">{index + 1} of {total}</dd></div>
          <div><dt className="text-muted-foreground">Size</dt><dd className="mt-0.5 font-medium tabular-nums">{Math.round(page.w)} × {Math.round(page.h)} pt</dd></div>
        </dl>
      )}
      <div className="mt-auto pt-6">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Shortcuts</p>
        <ul className="space-y-1.5 text-xs">
          {SHORTCUTS.map(([label, keys]) => (
            <li key={label} className="flex justify-between">
              <span className="text-muted-foreground">{label}</span>
              <kbd className="rounded border bg-muted px-1.5 font-mono text-[10px]">{keys}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}