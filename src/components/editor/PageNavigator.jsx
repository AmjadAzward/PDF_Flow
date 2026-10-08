import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from '@/components/common/IconButton';

export default function PageNavigator({ editor }) {
  const { pages, currentIndex, actions } = editor;
  const go = (i) => pages[i] && actions.selectPage(pages[i].id);
  return (
    <div className="pointer-events-auto flex items-center gap-1 rounded-full border bg-card/90 p-1 shadow-lg backdrop-blur-md">
      <IconButton label="Previous page" shortcut="PgUp" icon={ChevronLeft} side="top" onClick={() => go(currentIndex - 1)} disabled={currentIndex === 0} className="rounded-full" />
      <span className="min-w-[72px] text-center text-xs font-medium tabular-nums" aria-live="polite">
        {currentIndex + 1} <span className="text-muted-foreground">/ {pages.length}</span>
      </span>
      <IconButton label="Next page" shortcut="PgDn" icon={ChevronRight} side="top" onClick={() => go(currentIndex + 1)} disabled={currentIndex >= pages.length - 1} className="rounded-full" />
    </div>
  );
}