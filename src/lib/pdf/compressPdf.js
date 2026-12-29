import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from './pdfjs';
import { createPageCopier } from './pageCopier';
import { createYielder } from './yieldToBrowser';

// Client-side PDF compression. Two strategies:
//  - repack: lossless re-save with object streams. Cheap, keeps vectors/text,
//    modest reduction. Used as the "light" level and as a safety baseline.
//  - rasterize: render each page to a JPEG at a given DPI/quality and rebuild
//    a flat PDF. Much larger reduction for scanned/image-heavy documents at
//    the cost of losing selectable text.
// We always compute the lossless repack, then (for stronger levels) the
// rasterized version, and return whichever is actually smaller — so the user
// never ends up with a bigger file than they started with.

const LEVELS = {
  light: { dpi: 200, quality: 0.8 },
  recommended: { dpi: 144, quality: 0.62 },
  strong: { dpi: 96, quality: 0.45 },
};

async function repack(bytes, onProgress, signal) {
  const doc = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const total = doc.getPageCount();
  const copyPage = createPageCopier(doc, out);
  const yieldToBrowser = createYielder();
  for (let i = 0; i < total; i++) {
    if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
    out.addPage(copyPage(i));
    onProgress?.((i + 1) / total);
    await yieldToBrowser();
  }
  return new Uint8Array(await out.save({ useObjectStreams: true }));
}

async function rasterize(bytes, { dpi, quality }, onProgress, signal) {
  const src = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  try {
    const out = await PDFDocument.create();
    for (let i = 0; i < src.numPages; i++) {
      if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
      const page = await src.getPage(i + 1);
      const viewport = page.getViewport({ scale: dpi / 72 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      try {
        await page.render({ canvasContext: ctx, viewport }).promise;
        const base64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];
        const img = await out.embedJpg(base64);
        const p = out.addPage([viewport.width, viewport.height]);
        p.drawImage(img, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      } finally {
        canvas.width = 0;
        page.cleanup();
      }
      onProgress?.((i + 1) / src.numPages);
    }
    return new Uint8Array(await out.save({ useObjectStreams: true }));
  } finally {
    await src.loadingTask.destroy();
  }
}

export async function compressPdf(bytes, level, onProgress, signal) {
  if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
  const original = bytes.byteLength;
  const lossless = level === 'light' || !LEVELS[level];
  // Leave the last 5% for saving. Repacking is the quick first part of a rasterized run.
  const repackShare = lossless ? 95 : 15;
  const light = await repack(bytes, (p) => onProgress?.(Math.round(p * repackShare)), signal);

  if (lossless) {
    onProgress?.(100);
    return finalize(light, original, 'light');
  }

  const raster = await rasterize(bytes, LEVELS[level], (p) => onProgress?.(Math.round(repackShare + p * (95 - repackShare))), signal);
  onProgress?.(100);

  // Never hand back a file larger than the lossless repack.
  if (raster.byteLength < light.byteLength) {
    return finalize(raster, original, level);
  }
  return finalize(light, original, 'light');
}

function finalize(resultBytes, original, method) {
  const finalSize = resultBytes.byteLength;
  const saved = Math.max(0, original - finalSize);
  return {
    bytes: resultBytes,
    method,
    originalSize: original,
    finalSize,
    saved,
    ratio: original > 0 ? saved / original : 0,
  };
}
