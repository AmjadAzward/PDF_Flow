import { useState } from 'react';
import { createText, createDrawing, createHighlight, createShape, createRedaction } from '@/lib/pdf/elements';
import { extractPageTextLines, findTextLineAt, createTextReplacement } from '@/lib/pdf/textExtract';
import { rotateVec } from '@/lib/pdf/geometry';
import { toast } from '@/components/ui/use-toast';

function track(onMove, onUp) {
  const up = (e) => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    onUp(e);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

function resizePatch(o, dx, dy, free) {
  const [lx, ly] = rotateVec(dx, dy, -(o.rotation || 0));
  const w = Math.max(8, o.w + lx);
  if (o.type === 'text') return { fontSize: Math.max(4, Math.round(o.fontSize * (w / o.w) * 10) / 10) };
  const keepRatio = (o.type === 'image' || o.type === 'signature') && !free;
  const isLine = o.type === 'shape' && (o.shape === 'line' || o.shape === 'arrow');
  return { w, h: keepRatio ? (w * o.h) / o.w : Math.max(isLine ? 1 : 8, o.h + ly) };
}

function capturePageRegion(inner, rect, page) {
  const source = inner?.querySelector('canvas');
  if (!source || rect.w < 2 || rect.h < 2) return null;
  const sx = Math.max(0, Math.round((rect.x / page.w) * source.width));
  const sy = Math.max(0, Math.round((rect.y / page.h) * source.height));
  const sw = Math.max(1, Math.min(source.width - sx, Math.round((rect.w / page.w) * source.width)));
  const sh = Math.max(1, Math.min(source.height - sy, Math.round((rect.h / page.h) * source.height)));
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  canvas.getContext('2d').drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvas.toDataURL('image/png');
}

export default function useOverlayInteractions({ innerRef, page, scale, editor }) {
  const { tool, toolSettings, actions, setTool } = editor;
  const [draft, setDraft] = useState(null);

  // Converts a pointer position into unrotated PDF page coordinates.
  const toPoint = (e) => {
    const r = innerRef.current.getBoundingClientRect();
    const [lx, ly] = rotateVec(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), -page.rotation);
    return { x: lx / scale + page.w / 2, y: ly / scale + page.h / 2 };
  };
  const clamp = (p) => ({ x: Math.min(Math.max(p.x, 0), page.w), y: Math.min(Math.max(p.y, 0), page.h) });

  const onBackgroundPointerDown = (e) => {
    if (e.button !== 0) return;
    if (tool === 'select' || tool === 'eraser') { actions.select(null); return; }
    e.preventDefault();
    const p = clamp(toPoint(e));
    if (tool === 'editText') {
      const pdfDoc = editor.pdfDocs[page.srcId];
      extractPageTextLines(pdfDoc, page.srcId, page.index).then((lines) => {
        const line = findTextLineAt(lines, p);
        if (!line) {
          toast({
            variant: 'destructive',
            title: 'No editable text found here',
            description: lines.length
              ? 'Click directly on the text line you want to edit.'
              : 'This page has no selectable text — it may be a scanned image or outlined text.',
          });
          return;
        }
        const { cover, texts, focus } = createTextReplacement(line, p.x);
        actions.addElements([cover, ...texts], focus.id);
        actions.setEditing(focus.id);
        setTool('select');
      });
      return;
    }
    if (tool === 'editObject') {
      let q = p;
      setDraft({ type: 'editObject', a: p, b: p });
      track((ev) => {
        q = clamp(toPoint(ev));
        setDraft({ type: 'editObject', a: p, b: q });
      }, () => {
        setDraft(null);
        const rect = { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) };
        if (rect.w < 6 || rect.h < 6) {
          toast({ title: 'Drag around an object', description: 'Draw a box around the existing text or image you want to move or remove.' });
          return;
        }
        const src = capturePageRegion(innerRef.current, rect, page);
        if (!src) {
          toast({ variant: 'destructive', title: 'Could not capture that object', description: 'Wait for the page to finish rendering and try again.' });
          return;
        }
        const cover = {
          id: `cover-${Date.now()}-${Math.random().toString(36).slice(2)}`, type: 'shape', shape: 'rect',
          x: rect.x - 1, y: rect.y - 1, w: rect.w + 2, h: rect.h + 2,
          fill: '#ffffff', stroke: 'transparent', strokeWidth: 0, opacity: 1, rotation: 0,
          capturedObjectCover: true,
        };
        const lifted = {
          id: `object-${Date.now()}-${Math.random().toString(36).slice(2)}`, type: 'image', src,
          x: rect.x, y: rect.y, w: rect.w, h: rect.h, opacity: 1, rotation: 0,
          capturedExistingObject: true,
        };
        actions.addElements([cover, lifted], lifted.id);
        setTool('select');
        toast({ title: 'Object is now editable', description: 'Move or resize it, or press Delete to remove it from the page.' });
      });
      return;
    }
    if (tool === 'text') {
      const el = createText(p, toolSettings.text);
      actions.add(el);
      actions.setEditing(el.id);
      setTool('select');
      actions.select(el.id);
      actions.setEditing(el.id);
      return;
    }
    if (tool === 'draw') {
      const pts = [[p.x, p.y]];
      setDraft({ type: 'draw', pts });
      track((ev) => {
        const q = clamp(toPoint(ev));
        pts.push([q.x, q.y]);
        setDraft({ type: 'draw', pts: [...pts] });
      }, () => {
        setDraft(null);
        if (pts.length > 1) actions.add(createDrawing(pts, toolSettings.draw), { select: false });
      });
      return;
    }
    if (tool === 'highlight' || tool === 'shape' || tool === 'redact') {
      let q = p;
      setDraft({ type: tool, a: p, b: p });
      track((ev) => { q = clamp(toPoint(ev)); setDraft({ type: tool, a: p, b: q }); }, () => {
        setDraft(null);
        const el =
          tool === 'highlight' ? createHighlight(p, q, toolSettings.highlight) :
          tool === 'redact' ? createRedaction(p, q, toolSettings.redact) :
          createShape(p, q, toolSettings.shape);
        if (!el) return;
        actions.add(el, { select: tool === 'shape' });
        if (tool === 'shape') setTool('select');
        if (tool === 'shape') actions.select(el.id);
      });
    }
  };

  const onElementPointerDown = (e, el, mode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    // Suppress the browser's default gesture (native image drag, text
    // selection) so it can't fire dragstart/pointercancel and steal the drag.
    // Text elements keep default behavior so click/double-click-to-edit works.
    if (el.type !== 'text') e.preventDefault();
    if (tool === 'eraser') { if (el.type === 'draw') actions.remove(el.id); return; }
    actions.select(el.id);
    // Capture the pointer on the element so the move/up stream is delivered to
    // it for the whole gesture, even if the pointer crosses other elements or
    // the overlay re-renders mid-drag.
    try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* best-effort */ }
    const p0 = toPoint(e);
    track((ev) => {
      const p = toPoint(ev);
      const dx = p.x - p0.x;
      const dy = p.y - p0.y;
      // A click naturally produces tiny pointer movements on real mice and
      // touchpads. Do not treat that jitter as a drag, otherwise an element
      // shifts by a pixel or two every time the user merely selects it.
      if (mode === 'move' && Math.hypot(dx, dy) * scale < 4) return;
      let patch;
      if (mode === 'move') patch = { x: el.x + dx, y: el.y + dy };
      else if (mode === 'resize') patch = resizePatch(el, dx, dy, ev.shiftKey);
      else {
        const cx = el.x + el.w / 2;
        const cy = el.y + el.h / 2;
        let a = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90;
        if (ev.shiftKey) a = Math.round(a / 15) * 15;
        patch = { rotation: Math.round(a) };
      }
      actions.update(el.id, patch, { transient: true });
    }, () => actions.commit());
  };

  return { draft, onBackgroundPointerDown, onElementPointerDown };
}
