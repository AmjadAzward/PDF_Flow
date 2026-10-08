import React from 'react';
import { lineEndpoints, arrowHead, arrowSize } from '@/lib/pdf/geometry';

export default function ShapeView({ el }) {
  const sw = el.strokeWidth;
  const fill = el.fill === 'transparent' ? 'none' : el.fill;
  const stroke = sw > 0 ? el.stroke : 'none';
  const isLine = el.shape === 'line' || el.shape === 'arrow';
  const l = isLine ? lineEndpoints(el) : null;

  return (
    <svg className="h-full w-full overflow-visible" viewBox={`0 0 ${el.w} ${el.h}`} preserveAspectRatio="none">
      {el.shape === 'rect' && (
        <rect x={sw / 2} y={sw / 2} width={Math.max(0, el.w - sw)} height={Math.max(0, el.h - sw)} fill={fill} stroke={stroke} strokeWidth={sw} />
      )}
      {el.shape === 'ellipse' && (
        <ellipse cx={el.w / 2} cy={el.h / 2} rx={Math.max(0, (el.w - sw) / 2)} ry={Math.max(0, (el.h - sw) / 2)} fill={fill} stroke={stroke} strokeWidth={sw} />
      )}
      {isLine && <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />}
      {el.shape === 'arrow' && (
        <polygon points={arrowHead(l, arrowSize(el)).map((p) => p.join(',')).join(' ')} fill={el.stroke} />
      )}
    </svg>
  );
}