import React, { useEffect, useRef } from 'react';
import { textCss } from '@/lib/pdf/fonts';

export default function TextEditor({ el, scale, onChange, onDone }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  return (
    <textarea
      ref={ref}
      aria-label="Edit text"
      value={el.text}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onDone}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.key === 'Escape' && ref.current.blur()}
      className="absolute left-0 top-0 resize-none overflow-hidden border-0 bg-transparent p-0 outline-none ring-1 ring-primary/40"
      style={{ ...textCss(el, scale), width: el.w * scale + el.fontSize * scale, height: el.h * scale, opacity: el.opacity }}
    />
  );
}