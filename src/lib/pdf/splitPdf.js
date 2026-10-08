import { PDFDocument } from 'pdf-lib';

// Creates one PDF per group of zero-based page indexes.
export async function splitPdf(bytes, groups, baseName) {
  const src = await PDFDocument.load(bytes);
  const results = [];
  for (const g of groups) {
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, g.indexes);
    copied.forEach((p) => out.addPage(p));
    results.push({
      name: `${baseName}-pages-${g.label}.pdf`,
      pageCount: g.indexes.length,
      data: await out.save(),
    });
  }
  return results;
}