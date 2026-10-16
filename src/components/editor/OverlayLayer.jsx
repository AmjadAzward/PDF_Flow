import React from 'react';
import useOverlayInteractions from '@/hooks/useOverlayInteractions';
import OverlayElement from '@/components/editor/OverlayElement';
import ElementView from '@/components/editor/elements/ElementView';
import { createDrawing, createHighlight, createShape, createRedaction } from '@/lib/pdf/elements';

const CURSORS = { select: 'default', eraser: 'default', text: 'text', editText: 'text', editObject: 'crosshair', draw: 'crosshair', highlight: 'crosshair', shape: 'crosshair', redact: 'crosshair' };

function draftElement(draft, s) {
  if (!draft) return null;
  if (draft.type === 'draw') return draft.pts.length > 1 ? createDrawing(draft.pts, s.draw) : null;
  if (Math.hypot(draft.b.x - draft.a.x, draft.b.y - draft.a.y) < 4) return null;
  if (draft.type === 'editObject') return createShape(draft.a, draft.b, { shape: 'rect', fill: 'transparent', stroke: '#e94725', strokeWidth: 2, opacity: 1 });
  if (draft.type === 'highlight') return createHighlight(draft.a, draft.b, s.highlight);
  if (draft.type === 'redact') return createRedaction(draft.a, draft.b, s.redact);
  return createShape(draft.a, draft.b, s.shape);
}

// Editable layer placed exactly over the rendered PDF page.
export default function OverlayLayer({ page, scale, innerRef, editor }) {
  const { draft, onBackgroundPointerDown, onElementPointerDown } = useOverlayInteractions({ innerRef, page, scale, editor });
  const { tool } = editor;
  const interactive = tool === 'select' || tool === 'eraser';
  const preview = draftElement(draft, editor.toolSettings);

  return (
    <div
      className="absolute inset-0"
      style={{ cursor: CURSORS[tool], touchAction: interactive ? 'auto' : 'none' }}
      onPointerDown={onBackgroundPointerDown}
      // Uploaded images are native <img> elements the browser may try to drag
      // natively; canceling dragstart keeps the pointer-drag gesture alive.
      onDragStart={(e) => e.preventDefault()}
    >
      {page.elements.map((el) => (
        <OverlayElement
          key={el.id}
          el={el}
          scale={scale}
          editor={editor}
          interactive={interactive && !el.capturedObjectCover}
          eraser={tool === 'eraser'}
          onPointerDown={onElementPointerDown}
        />
      ))}
      {preview && <ElementView el={preview} scale={scale} className="pointer-events-none" />}
    </div>
  );
}
