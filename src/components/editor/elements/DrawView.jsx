import React from 'react';

export default function DrawView({ el, scale }) {
  return (
    <svg className="h-full w-full overflow-visible" viewBox={`0 0 ${el.vw} ${el.vh}`} preserveAspectRatio="none">
      <polyline
        points={el.pts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={el.color}
        strokeWidth={el.width * scale}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}