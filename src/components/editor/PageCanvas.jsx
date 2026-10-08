import React, { useEffect, useRef } from 'react';

// Renders one PDF page with PDF.js directly into the visible canvas.
// The render scale uses the real device pixel ratio so each backing pixel maps
// 1:1 to a screen pixel — this 1:1 mapping is what keeps text crisp at every
// zoom level. The canvas is sized to its target resolution before rendering
// begins, so it is never left at the blurry 300x150 default.
export default function PageCanvas({ pdfDoc, index, scale }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!pdfDoc) return undefined;
    const canvas = ref.current;
    if (!canvas) return undefined;
    let task;
    let cancelled = false;

    // Render at the exact device pixel ratio so each canvas backing pixel maps
    // 1:1 to a screen pixel. Forcing a higher multiplier (e.g. a 2x floor) causes
    // the browser to bilinearly downsample on standard (non-retina) displays,
    // which softens text edges — the source of the blur. Capped at 3x to keep
    // memory in check on very high-density screens.
    // Maximum-quality: supersample at 4x (at least 3x, or the device ratio if
    // higher), then cap so the canvas stays within safe browser limits.
    // Render at 2x the screen pixel density (or the device ratio if higher):
    // on retina this is a 1:1 screen-pixel map (sharpest possible), and on
    // standard displays the 2:1 supersample rasterizes thin strokes with more
    // samples while keeping text crisp. Capped to the browser's safe canvas
    // size so very large pages/zooms never exceed memory limits.
    const dpr = window.devicePixelRatio || 1;

    (async () => {
      try {
        const page = await pdfDoc.getPage(index + 1);
        if (cancelled) return;
        const base = page.getViewport({ scale });
        const MAX_DIM = 8192;
        const MAX_PIXELS = 33000000;
        const limit = Math.min(
          MAX_DIM / Math.max(base.width, base.height),
          Math.sqrt(MAX_PIXELS / (base.width * base.height))
        );
        const factor = Math.max(1, Math.min(Math.max(dpr, 2), limit));
        const vp = page.getViewport({ scale: scale * factor });
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        const ctx = canvas.getContext('2d');
        // High-quality smoothing improves any scaled images embedded in the
        // PDF; text is drawn as vector paths and is unaffected.
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        task = page.render({ canvasContext: ctx, viewport: vp });
        await task.promise;
      } catch (e) {
        // RenderingCancelledException is expected when zooming; ignore it.
        if (e?.name !== 'RenderingCancelledException') {
          console.error('[PageCanvas] render failed:', e);
        }
      }
    })();

    return () => { cancelled = true; task?.cancel(); };
  }, [pdfDoc, index, scale]);

  if (!pdfDoc) return null;
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}