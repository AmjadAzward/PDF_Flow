import React from 'react';
import { cn } from '@/lib/utils';

// Renders a page at its unrotated size, rotated visually by the user's rotation.
export default function RotatedPage({ page, scale, innerRef, clip, className, children }) {
  const sideways = page.rotation % 180 !== 0;
  const w = page.w * scale;
  const h = page.h * scale;
  return (
    <div className={cn('relative shrink-0', className)} style={{ width: sideways ? h : w, height: sideways ? w : h }}>
      <div
        ref={innerRef}
        className={cn('absolute left-1/2 top-1/2 bg-paper transition-transform duration-300', clip && 'overflow-hidden')}
        style={{ width: w, height: h, transform: `translate(-50%, -50%) rotate(${page.rotation}deg)` }}
      >
        {children}
      </div>
    </div>
  );
}