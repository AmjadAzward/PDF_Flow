import { PDFDocument, degrees } from 'pdf-lib';
import { renderElementsToCanvas } from './renderElements';
import { EXPORT_OVERLAY_SCALE } from './config';
import { createPageCopier } from './pageCopier';
import { createYielder } from './yieldToBrowser';

const norm = (a) => ((a % 360) + 360) % 360;

// Encodes each overlay as it is added, not all at once while saving, so progress
// stays accurate. Consecutive identical overlays (a watermark) are stored once.
function createOverlayEmbedder(out) {
  let last = { url: null, image: null };
  return async (url) => {
    if (url !== last.url) {
      const image = await out.embedPng(url);
      await image.embed();
      last = { url, image };
    }
    return last.image;
  };
}

// Stamps the overlay onto the page, compensating for the page's built-in rotation.
async function stampOverlay(out, pdfPage, page, base, embedOverlay) {
  const canvas = await renderElementsToCanvas(page.elements, page.w, page.h, EXPORT_OVERLAY_SCALE);
  const png = await embedOverlay(canvas.toDataURL('image/png'));
  const { x, y, width: cw, height: ch } = pdfPage.getCropBox();
  const origin = { 0: [x, y], 90: [x + cw, y], 180: [x + cw, y + ch], 270: [x, y + ch] }[base] || [x, y];
  pdfPage.drawImage(png, { x: origin[0], y: origin[1], width: page.w, height: page.h, rotate: degrees(base) });
}

// Builds a brand-new PDF from the editor state: page order, rotations and overlays.
export async function buildPdf(sources, pages, { signal, onProgress } = {}) {
  if (pages.some(page => page.elements.some(el => el.redaction))) {
    const { redactedExport } = await import('./redactedExport');
    return redactedExport(sources, pages, { signal, onProgress });
  }
  const out = await PDFDocument.create();
  const copiers = {};
  const embedOverlay = createOverlayEmbedder(out);
  const yieldToBrowser = createYielder();
  for (let pageNumber = 0; pageNumber < pages.length; pageNumber += 1) {
    if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
    const page = pages[pageNumber];
    let pdfPage;
    if (page.srcId) {
      if (!copiers[page.srcId]) {
        const src = sources.find((s) => s.id === page.srcId);
        copiers[page.srcId] = createPageCopier(await PDFDocument.load(src.bytes), out);
      }
      pdfPage = copiers[page.srcId](page.index);
      out.addPage(pdfPage);
    } else {
      pdfPage = out.addPage([page.w, page.h]);
    }
    const base = norm(pdfPage.getRotation().angle);
    if (page.elements?.length) await stampOverlay(out, pdfPage, page, base, embedOverlay);
    pdfPage.setRotation(degrees(norm(base + (page.rotation || 0))));
    onProgress?.(Math.round(((pageNumber + 1) / pages.length) * 95));
    await yieldToBrowser();
  }
  const result = await out.save();
  if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
  onProgress?.(100);
  return result;
}
