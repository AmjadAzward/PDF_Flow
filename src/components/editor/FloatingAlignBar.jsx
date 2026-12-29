import React from 'react';
import {
  AlignCenter, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal,
  AlignEndVertical, AlignJustify, AlignLeft,
  AlignRight, AlignStartHorizontal, AlignStartVertical, Copy, Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Btn = ({ label, active, destructive, onClick, icon: Icon }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      'grid h-8 w-8 place-items-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      active
        ? 'bg-primary text-primary-foreground shadow-sm'
        : destructive
          ? 'text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
    )}
  >
    <Icon className="h-4 w-4" strokeWidth={1.85} />
  </button>
);

const Sep = () => <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />;

export function getPageAlignmentPatch(el, page, mode) {
  if (!el || !page) return null;
  switch (mode) {
    case 'left': return { x: 0 };
    case 'center-h': return { x: Math.round(((page.w - el.w) / 2) * 100) / 100 };
    case 'right': return { x: Math.max(0, Math.round((page.w - el.w) * 100) / 100) };
    case 'top': return { y: 0 };
    case 'center-v': return { y: Math.round(((page.h - el.h) / 2) * 100) / 100 };
    case 'bottom': return { y: Math.max(0, Math.round((page.h - el.h) * 100) / 100) };
    default: return null;
  }
}

export default function FloatingAlignBar({ el, page, onAlign, onTextAlign, onDuplicate, onDelete }) {
  if (!el || !page) return null;
  return (
    <div
      role="toolbar"
      aria-label="Quick alignment toolbar"
      className="pointer-events-auto flex max-w-[calc(100%-1.5rem)] items-center gap-0.5 overflow-x-auto rounded-2xl border border-border/80 bg-card/95 p-1 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.4)] backdrop-blur-lg"
    >
      <Btn label="Align to left edge of page" icon={AlignStartVertical} onClick={() => onAlign('left')} />
      <Btn label="Center horizontally on page" icon={AlignCenterVertical} onClick={() => onAlign('center-h')} />
      <Btn label="Align to right edge of page" icon={AlignEndVertical} onClick={() => onAlign('right')} />
      <Sep />
      <Btn label="Align to top edge of page" icon={AlignStartHorizontal} onClick={() => onAlign('top')} />
      <Btn label="Center vertically on page" icon={AlignCenterHorizontal} onClick={() => onAlign('center-v')} />
      <Btn label="Align to bottom edge of page" icon={AlignEndHorizontal} onClick={() => onAlign('bottom')} />
      {el.type === 'text' && (
        <>
          <Sep />
          <Btn label="Align text left" icon={AlignLeft} active={(el.align || 'left') === 'left'} onClick={() => onTextAlign('left')} />
          <Btn label="Align text center" icon={AlignCenter} active={el.align === 'center'} onClick={() => onTextAlign('center')} />
          <Btn label="Align text right" icon={AlignRight} active={el.align === 'right'} onClick={() => onTextAlign('right')} />
          <Btn label="Justify text" icon={AlignJustify} active={el.align === 'justify'} onClick={() => onTextAlign('justify')} />
        </>
      )}
      <Sep />
      <Btn label="Duplicate element" icon={Copy} onClick={onDuplicate} />
      <Btn label="Delete element" icon={Trash2} destructive onClick={onDelete} />
    </div>
  );
}
