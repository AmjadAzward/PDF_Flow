import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCw } from 'lucide-react';
import { loadPdfJs } from '@/lib/pdf/pdfjs';
import { cn } from '@/lib/utils';

export function formatIndexRanges(indexes) {
  const sorted = [...new Set(indexes)].sort((a, b) => a - b);
  if (!sorted.length) return '';
  const parts = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === end + 1) end = sorted[i];
    else {
      parts.push(start === end ? `${start + 1}` : `${start + 1}-${end + 1}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  parts.push(start === end ? `${start + 1}` : `${start + 1}-${end + 1}`);
  return parts.join(', ');
}

function ThumbCard({ doc, index, selected, rotation, onClick, onRotate }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!doc) return undefined;
    let active = true;
    let canvas;
    doc.getPage(index + 1).then(async (page) => {
      if (!active) return;
      const vp = page.getViewport({ scale: 0.35 });
      canvas = document.createElement('canvas');
      canvas.width = Math.ceil(vp.width);
      canvas.height = Math.ceil(vp.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      page.cleanup();
      if (active) setUrl(canvas.toDataURL('image/jpeg', 0.72));
      canvas.width = 0;
    }).catch(() => {});
    return () => { active = false; if (canvas) canvas.width = 0; };
  }, [doc, index]);

  return (
    <div
      className={cn(
        'group relative flex flex-col items-center rounded-xl border p-2 transition-all',
        selected ? 'border-primary bg-primary/5 ring-1 ring-primary/40' : 'border-border/80 bg-card hover:border-primary/40'
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={onRotate ? undefined : selected}
        aria-label={`Page ${index + 1}`}
        className="relative flex w-full flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/60">
          {url ? (
            <img
              src={url}
              alt={`Page ${index + 1}`}
              className="max-h-full max-w-full object-contain transition-transform duration-200"
              style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}
            />
          ) : (
            <span className="text-[11px] text-muted-foreground">{index + 1}</span>
          )}
          {selected && !onRotate && (
            <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
              <Check className="h-3 w-3" />
            </span>
          )}
        </div>
        <span className="mt-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
          Page {index + 1}{rotation ? ` · ${rotation}°` : ''}
        </span>
      </button>
      {onRotate && (
        <button
          type="button"
          onClick={() => onRotate(index)}
          aria-label={`Rotate page ${index + 1}`}
          className="mt-1 inline-flex h-7 w-full items-center justify-center gap-1 rounded-lg border border-border/70 bg-background text-[11px] font-medium transition-colors hover:border-primary/50 hover:text-primary"
        >
          <RotateCw className="h-3 w-3" /> Rotate
        </button>
      )}
    </div>
  );
}

export default function PdfThumbnailPicker({
  bytes,
  pageCount,
  selectedIndexes = [],
  onChangeSelected,
  rotations,
  onRotatePage,
  maxPreviewPages = 48,
}) {
  const [doc, setDoc] = useState(null);
  const lastClickedRef = useRef(null);

  useEffect(() => {
    if (!bytes) return undefined;
    let active = true;
    let loaded = null;
    loadPdfJs(bytes).then((pdf) => {
      loaded = pdf;
      if (active) setDoc(pdf);
      else pdf.loadingTask.destroy();
    }).catch(() => {});
    return () => {
      active = false;
      loaded?.loadingTask.destroy();
    };
  }, [bytes]);

  const count = Math.min(pageCount, maxPreviewPages);
  const selectedSet = new Set(selectedIndexes);

  const toggle = (index, event) => {
    if (!onChangeSelected) return;
    if (event?.shiftKey && lastClickedRef.current !== null) {
      const a = Math.min(lastClickedRef.current, index);
      const b = Math.max(lastClickedRef.current, index);
      const next = new Set(selectedIndexes);
      for (let i = a; i <= b; i += 1) next.add(i);
      onChangeSelected([...next].sort((x, y) => x - y));
    } else {
      const next = selectedSet.has(index)
        ? selectedIndexes.filter((i) => i !== index)
        : [...selectedIndexes, index].sort((x, y) => x - y);
      onChangeSelected(next);
    }
    lastClickedRef.current = index;
  };

  return (
    <div className="space-y-2.5">
      {onChangeSelected && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Click pages (Shift+click for ranges)</span>
          <div className="flex items-center gap-2">
            <button type="button" className="font-medium hover:text-foreground" onClick={() => onChangeSelected(Array.from({ length: pageCount }, (_, i) => i))}>All</button>
            <span>·</span>
            <button type="button" className="font-medium hover:text-foreground" onClick={() => onChangeSelected([])}>None</button>
            <span>·</span>
            <button type="button" className="font-medium hover:text-foreground" onClick={() => onChangeSelected(Array.from({ length: pageCount }, (_, i) => i).filter((i) => !selectedSet.has(i)))}>Invert</button>
          </div>
        </div>
      )}
      <div className="grid max-h-[26rem] grid-cols-3 gap-2.5 overflow-y-auto rounded-2xl border bg-muted/20 p-3 sm:grid-cols-4 md:grid-cols-5">
        {Array.from({ length: count }, (_, index) => (
          <ThumbCard
            key={index}
            doc={doc}
            index={index}
            selected={selectedSet.has(index)}
            rotation={rotations?.[index] || 0}
            onClick={(event) => (onRotatePage ? onRotatePage(index) : toggle(index, event))}
            onRotate={onRotatePage}
          />
        ))}
      </div>
      {pageCount > maxPreviewPages && (
        <p className="text-xs text-muted-foreground">
          Showing first {maxPreviewPages} of {pageCount} page thumbnails. Use the range input for later pages.
        </p>
      )}
    </div>
  );
}
