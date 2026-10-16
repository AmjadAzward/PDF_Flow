import React, { useRef } from 'react';
import {
  MousePointer2, Type, ImagePlus, PenLine, Pencil, Eraser, Highlighter, Shapes, EyeOff, Stamp, Hash, FilePen, ScanSearch,
} from 'lucide-react';
import IconButton from '@/components/common/IconButton';
import ImageTool from '@/components/editor/ImageTool';
import { cn } from '@/lib/utils';

const TOOLS = [
  { id: 'select', label: 'Select', icon: MousePointer2, shortcut: 'V' },
  { id: 'editText', label: 'Edit existing text', icon: FilePen },
  { id: 'editObject', label: 'Move or remove existing object', icon: ScanSearch },
  { id: 'text', label: 'Text', icon: Type, shortcut: 'T' },
  { id: 'image', label: 'Image', icon: ImagePlus },
  { id: 'signature', label: 'Signature', icon: PenLine },
  { id: 'draw', label: 'Draw', icon: Pencil, shortcut: 'P' },
  { id: 'eraser', label: 'Eraser', icon: Eraser, shortcut: 'E' },
  { id: 'highlight', label: 'Highlight', icon: Highlighter, shortcut: 'H' },
  { id: 'shape', label: 'Shape', icon: Shapes, shortcut: 'R' },
];

const EXTRA = [
  { id: 'redact', label: 'Redact', icon: EyeOff, shortcut: 'X' },
  { id: 'watermark', label: 'Watermark', icon: Stamp },
  { id: 'pageNumbers', label: 'Page numbers', icon: Hash },
];

export default function EditorToolbar({ editor, onOpenSignature, onOpenWatermark, onOpenPageNumbers, orientation = 'vertical' }) {
  const imageRef = useRef(null);
  const vertical = orientation === 'vertical';
  const side = vertical ? 'left' : 'top';

  const choose = (id) => {
    if (id === 'image') return imageRef.current?.click();
    if (id === 'signature') return onOpenSignature();
    if (id === 'watermark') return onOpenWatermark();
    if (id === 'pageNumbers') return onOpenPageNumbers();
    return editor.setTool(id);
  };

  return (
    <div
      role="toolbar"
      aria-label="Editing tools"
      aria-orientation={orientation}
      className={cn('flex gap-1 p-2', vertical ? 'h-full flex-col items-center' : 'scrollbar-thin items-center overflow-x-auto')}
    >
      {TOOLS.map((t) => (
        <IconButton key={t.id} label={t.label} shortcut={t.shortcut} icon={t.icon} side={side} active={editor.tool === t.id} onClick={() => choose(t.id)} />
      ))}
      <div className={cn('shrink-0 bg-border', vertical ? 'my-1.5 h-px w-6' : 'mx-1 h-6 w-px')} />
      {EXTRA.map((t) => (
        <IconButton
          key={t.id}
          label={t.label}
          shortcut={t.shortcut}
          icon={t.icon}
          side={side}
          active={editor.tool === t.id}
          onClick={() => choose(t.id)}
        />
      ))}
      <ImageTool inputRef={imageRef} onImage={(src, w, h) => editor.actions.addImage('image', src, w, h)} />
    </div>
  );
}
