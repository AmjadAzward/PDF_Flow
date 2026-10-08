import { useState } from 'react';
import { ZOOM_LEVELS } from '@/lib/pdf/config';

const clamp = (v) => Math.min(4, Math.max(0.1, v));

// Zoom only changes the display scale; element coordinates stay in PDF points.
export default function useZoom(container, page) {
  const [zoom, setZoom] = useState({ mode: 'fit-page', value: 1 });

  let scale = zoom.value;
  if (page && container.width && zoom.mode !== 'custom') {
    const sideways = page.rotation % 180 !== 0;
    const dw = sideways ? page.h : page.w;
    const dh = sideways ? page.w : page.h;
    const pad = container.width < 640 ? 40 : 80;
    const fitW = (container.width - pad) / dw;
    const padY = container.width < 640 ? 110 : 150; // room for the page navigator
    scale = clamp(zoom.mode === 'fit-width' ? fitW : Math.min(fitW, (container.height - padY) / dh));
  }

  const set = (v) => setZoom({ mode: 'custom', value: clamp(v) });
  return {
    scale,
    mode: zoom.mode,
    set,
    zoomIn: () => set(ZOOM_LEVELS.find((l) => l > scale + 0.001) ?? scale * 1.25),
    zoomOut: () => set([...ZOOM_LEVELS].reverse().find((l) => l < scale - 0.001) ?? scale / 1.25),
    fitWidth: () => setZoom({ mode: 'fit-width', value: 1 }),
    fitPage: () => setZoom({ mode: 'fit-page', value: 1 }),
  };
}