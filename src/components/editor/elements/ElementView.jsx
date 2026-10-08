import React from 'react';
import { textCss } from '@/lib/pdf/fonts';
import { cn } from '@/lib/utils';
import ShapeView from './ShapeView';
import DrawView from './DrawView';

function ElementContent({ el, scale }) {
  switch (el.type) {
    case 'text':
      return <div style={textCss(el, scale)}>{el.text}</div>;
    case 'image':
    case 'signature':
      return <img src={el.src} alt="" draggable={false} className="h-full w-full select-none" />;
    case 'highlight':
      return <div className="h-full w-full" style={{ background: el.color }} />;
    case 'shape':
      return <ShapeView el={el} />;
    case 'draw':
      return <DrawView el={el} scale={scale} />;
    default:
      return null;
  }
}

// Positions an element (PDF points × zoom) inside the page overlay.
export default function ElementView({ el, scale, hideContent, className, children, ...rest }) {
  return (
    <div
      {...rest}
      className={cn('absolute', el.type === 'highlight' && 'mix-blend-multiply', className)}
      style={{
        left: el.x * scale,
        top: el.y * scale,
        width: el.w * scale,
        height: el.h * scale,
        transform: `rotate(${el.rotation || 0}deg)`,
      }}
    >
      {!hideContent && (
        <div className="pointer-events-none absolute inset-0" style={{ opacity: el.opacity ?? 1 }}>
          <ElementContent el={el} scale={scale} />
        </div>
      )}
      {children}
    </div>
  );
}