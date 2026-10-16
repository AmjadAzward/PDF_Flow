import React, { useEffect, useRef } from 'react';
import { textCss } from '@/lib/pdf/fonts';

export default function TextEditor({ el, scale, onChange, onDone }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(node);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, []);

  return (
    <div
      ref={ref}
      role="textbox"
      aria-label="Edit text"
      aria-multiline="true"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onInput={(e) => onChange(e.currentTarget.innerText.replace(/\r/g, ''))}
      onBlur={onDone}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (e.key === 'Escape') ref.current?.blur(); }}
      className="absolute left-0 top-0 overflow-hidden border-0 bg-transparent p-0 outline-none ring-1 ring-primary/40"
      style={{ ...textCss(el, scale), width: el.w * scale + el.fontSize * scale, minHeight: el.h * scale, opacity: el.opacity }}
    >{el.text}</div>
  );
}
