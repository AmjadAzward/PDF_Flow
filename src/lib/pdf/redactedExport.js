import { PDFDocument, degrees } from 'pdf-lib';
import { loadPdfJs } from './pdfjs';
import { renderElementsToCanvas } from './renderElements';

// Never copy source PDF objects into a redacted document. Shared images, fonts,
// attachments and form values can otherwise survive on seemingly unrelated pages.
export async function redactedExport(sources, pages, { signal, onProgress }) {
  const out = await PDFDocument.create();
  const docs = new Map();
  try {
    for (const [index, page] of pages.entries()) {
      signal?.throwIfAborted();
      const scale = Math.min(2.5, Math.sqrt(16000000 / (page.w * page.h)));
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(page.w * scale);
      canvas.height = Math.ceil(page.h * scale);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (page.srcId) {
        if (!docs.has(page.srcId)) {
          const source = sources.find(item => item.id === page.srcId);
          docs.set(page.srcId, await loadPdfJs(source.bytes));
        }
        const original = await docs.get(page.srcId).getPage(page.index + 1);
        const viewport = original.getViewport({ scale });
        if (Math.abs(viewport.width - page.w * scale) > 1 || Math.abs(viewport.height - page.h * scale) > 1) {
          throw new Error('Page dimensions changed. Check redaction positions before exporting.');
        }
        await original.render({ canvasContext: ctx, viewport }).promise;
        original.cleanup();
      }
      const marks = page.elements.filter(el => !el.redaction);
      if (marks.length) ctx.drawImage(await renderElementsToCanvas(marks, page.w, page.h, scale), 0, 0);
      // Burn opaque masks last, with an extra pixel at each antialiased edge.
      for (const el of page.elements.filter(item => item.redaction)) {
        if (![el.x, el.y, el.w, el.h, el.rotation].every(Number.isFinite) || el.w <= 0 || el.h <= 0) {
          throw new Error('Invalid redaction. Redraw the box before exporting.');
        }
        ctx.save();
        ctx.translate((el.x + el.w / 2) * scale, (el.y + el.h / 2) * scale);
        ctx.rotate(el.rotation * Math.PI / 180);
        ctx.fillStyle = /^#[0-9a-f]{6}$/i.test(el.fill) ? el.fill : '#000000';
        ctx.fillRect(-el.w * scale / 2 - 1, -el.h * scale / 2 - 1, el.w * scale + 2, el.h * scale + 2);
        ctx.restore();
      }
      const image = await out.embedPng(canvas.toDataURL('image/png'));
      const target = out.addPage([page.w, page.h]);
      target.drawImage(image, { x: 0, y: 0, width: page.w, height: page.h });
      target.setRotation(degrees(page.rotation || 0));
      canvas.width = 0;
      onProgress?.(Math.round(95 * (index + 1) / pages.length));
    }
    signal?.throwIfAborted();
    const bytes = await out.save();
    onProgress?.(100);
    return bytes;
  } finally {
    await Promise.all([...docs.values()].map(doc => doc.loadingTask.destroy()));
  }
}
