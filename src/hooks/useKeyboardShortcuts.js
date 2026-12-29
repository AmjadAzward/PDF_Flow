import { useEffect, useRef } from 'react';

const TOOL_KEYS = { v: 'select', t: 'text', p: 'draw', e: 'eraser', h: 'highlight', r: 'shape', x: 'redact' };

export default function useKeyboardShortcuts(handlers) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    const onKey = (e) => {
      const h = ref.current;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && k === 's') { e.preventDefault(); h.download?.(); return; }
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); h.undo?.(); }
      else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); h.redo?.(); }
      else if (mod && (k === '=' || k === '+')) { e.preventDefault(); h.zoomIn?.(); }
      else if (mod && k === '-') { e.preventDefault(); h.zoomOut?.(); }
      else if (mod && k === 'd') { e.preventDefault(); h.duplicate?.(); }
      else if (k === 'delete' || k === 'backspace') { e.preventDefault(); h.deleteSelected?.(); }
      else if (k === 'escape') h.escape?.();
      else if (k === 'pageup') { e.preventDefault(); h.prevPage?.(); }
      else if (k === 'pagedown') { e.preventDefault(); h.nextPage?.(); }
      else if (e.key === '?' && !mod) { e.preventDefault(); h.shortcuts?.(); }
      else if (!mod && !e.altKey && TOOL_KEYS[k]) h.tool?.(TOOL_KEYS[k]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}