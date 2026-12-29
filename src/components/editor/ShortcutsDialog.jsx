import React from 'react';
import { Keyboard } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const GROUPS = [
  {
    title: 'Tools',
    items: [
      ['Select', 'V'],
      ['Text', 'T'],
      ['Draw', 'P'],
      ['Eraser', 'E'],
      ['Highlight', 'H'],
      ['Shape', 'R'],
      ['Redact', 'X'],
    ],
  },
  {
    title: 'Editing & Navigation',
    items: [
      ['Undo', 'Ctrl / ⌘ + Z'],
      ['Redo', 'Ctrl / ⌘ + Y'],
      ['Duplicate element', 'Ctrl / ⌘ + D'],
      ['Delete selected', 'Delete / Backspace'],
      ['Download PDF', 'Ctrl / ⌘ + S'],
      ['Zoom in / out', 'Ctrl / ⌘ + + / -'],
      ['Previous / next page', 'Page Up / Down'],
      ['Show shortcuts', '?'],
    ],
  },
];

export default function ShortcutsDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary dark:text-orange-400" />
            Keyboard shortcuts
          </DialogTitle>
          <DialogDescription>Work faster inside the PDF editor.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{group.title}</h3>
              <ul className="space-y-1.5 text-sm">
                {group.items.map(([label, keys]) => (
                  <li key={label} className="flex items-center justify-between gap-4 rounded-lg px-2 py-1 hover:bg-muted/50">
                    <span>{label}</span>
                    <kbd className="rounded-md border bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {keys}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
