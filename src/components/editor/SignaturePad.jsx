import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const INKS = ['#111827', '#1d4ed8'];

// Crops the canvas to the drawn strokes.
function trimCanvas(src) {
  const { width, height } = src;
  const data = src.getContext('2d').getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  const w = maxX - minX + 1, h = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d').drawImage(src, minX, minY, w, h, 0, 0, w, h);
  return out;
}

export default function SignaturePad({ onSave }) {
  const canvasRef = useRef(null);
  const last = useRef(null);
  const [ink, setInk] = useState(INKS[0]);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = canvasRef.current;
    c.width = c.offsetWidth * 2;
    c.height = c.offsetHeight * 2;
  }, []);

  const pos = (e) => {
    const c = canvasRef.current;
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = pos(e); };
  const move = (e) => {
    if (!last.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const p = pos(e);
    Object.assign(ctx, { strokeStyle: ink, lineWidth: 5, lineCap: 'round', lineJoin: 'round' });
    ctx.beginPath(); ctx.moveTo(...last.current); ctx.lineTo(...p); ctx.stroke();
    last.current = p;
    setEmpty(false);
  };
  const clear = () => {
    const c = canvasRef.current;
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    setEmpty(true);
  };
  const save = () => {
    const out = trimCanvas(canvasRef.current);
    onSave(out.toDataURL('image/png'), out.width / 2, out.height / 2);
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border bg-paper">
        <canvas
          ref={canvasRef}
          aria-label="Signature drawing area"
          className="block h-44 w-full touch-none cursor-crosshair"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => { last.current = null; }}
        />
        <div className="pointer-events-none absolute inset-x-8 bottom-10 border-b border-dashed border-neutral-300" />
        {empty && <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-neutral-400">Sign here</p>}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {INKS.map((c) => (
            <button key={c} type="button" aria-label={`Ink ${c}`} aria-pressed={ink === c} onClick={() => setInk(c)}
              className={cn('h-6 w-6 rounded-full', ink === c && 'ring-2 ring-primary ring-offset-2 ring-offset-background')} style={{ background: c }} />
          ))}
          <Button variant="ghost" size="sm" onClick={clear} disabled={empty}>Clear</Button>
        </div>
        <Button size="sm" onClick={save} disabled={empty} className="rounded-lg">Use signature</Button>
      </div>
    </div>
  );
}