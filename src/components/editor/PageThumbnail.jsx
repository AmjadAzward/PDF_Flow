import React from 'react';
import useThumbnail from '@/hooks/useThumbnail';
import RotatedPage from '@/components/editor/RotatedPage';
import ElementView from '@/components/editor/elements/ElementView';
import PageActionsMenu from '@/components/editor/PageActionsMenu';
import { cn } from '@/lib/utils';

const THUMB_WIDTH = 116;

export default function PageThumbnail({ page, number, selected, dragging, editor, onSelect, onExtract }) {
  const sideways = page.rotation % 180 !== 0;
  const scale = THUMB_WIDTH / (sideways ? page.h : page.w);
  const [ref, url] = useThumbnail(editor.pdfDocs[page.srcId], page.index, `${page.srcId}:${page.index}`);

  return (
    <div ref={ref} className="group relative">
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Go to page ${number}`}
        aria-current={selected ? 'page' : undefined}
        className={cn(
          'flex w-full flex-col items-center gap-2 rounded-xl p-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          selected ? 'bg-primary/10' : 'hover:bg-accent',
          dragging && 'bg-card shadow-xl ring-1 ring-border'
        )}
      >
        <RotatedPage
          page={page}
          scale={scale}
          clip
          className={cn('rounded-[2px] shadow-sm ring-1 ring-border transition-shadow', selected && 'ring-2 ring-primary')}
        >
          {url && <img src={url} alt="" draggable={false} className="absolute inset-0 h-full w-full" />}
          {page.elements.map((el) => (
            <ElementView key={el.id} el={el} scale={scale} className="pointer-events-none" />
          ))}
        </RotatedPage>
        <span className={cn('text-[11px] tabular-nums', selected ? 'font-semibold text-primary' : 'text-muted-foreground')}>
          {number}
        </span>
      </button>
      <PageActionsMenu
        page={page}
        number={number}
        editor={editor}
        onExtract={onExtract}
        className={cn('absolute right-3 top-3 opacity-0 group-hover:opacity-100', selected && 'opacity-100')}
      />
    </div>
  );
}