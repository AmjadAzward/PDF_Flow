import { loadPdfJs } from './pdfjs';
import { createPage } from './pageOps';

// Opens each source with PDF.js and builds the page list (sizes in points).
export async function loadSources(sources) {
  const pdfDocs = {};
  const pages = [];
  try {
    for (const src of sources) {
      const pdf = await loadPdfJs(src.bytes);
      pdfDocs[src.id] = pdf;
      const viewports = await Promise.all(
        Array.from({ length: pdf.numPages }, (_, i) =>
          pdf.getPage(i + 1).then((p) => p.getViewport({ scale: 1 }))
        )
      );
      viewports.forEach((vp, i) =>
        pages.push(createPage({ srcId: src.id, index: i, w: vp.width, h: vp.height }))
      );
    }
    return { pdfDocs, pages };
  } catch (err) {
    await Promise.all(Object.values(pdfDocs).map((d) => d.loadingTask.destroy()));
    throw err;
  }
}