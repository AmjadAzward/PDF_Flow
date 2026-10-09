import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import { createWorker } from 'tesseract.js';
import { createZip } from '@/lib/pdf/zip';
import { loadPdfJs, pdfjsLib } from '@/lib/pdf/pdfjs';

async function renderPages(bytes, transform) {
  const source = await loadPdfJs(bytes);
  const images = [];
  for (let number = 1; number <= source.numPages; number += 1) {
    const page = await source.getPage(number);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d', { alpha: false });
    await page.render({ canvasContext: context, viewport }).promise;
    transform?.(context, canvas);
    images.push({ canvas, width: viewport.width, height: viewport.height });
    page.cleanup();
  }
  await source.destroy();
  return images;
}

function canvasBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function imagesAsPdf(images) {
  let output;
  images.forEach(({ canvas, width, height }) => {
    const orientation = width > height ? 'landscape' : 'portrait';
    if (!output) output = new jsPDF({ orientation, unit: 'pt', format: [width, height], compress: true });
    else output.addPage([width, height], orientation);
    output.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, width, height, undefined, 'FAST');
  });
  return new Uint8Array(output.output('arraybuffer'));
}

async function extractText(bytes) {
  const source = await loadPdfJs(bytes);
  const pages = [];
  for (let number = 1; number <= source.numPages; number += 1) {
    const page = await source.getPage(number);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(' '));
  }
  await source.destroy();
  return pages;
}

export async function runAdvancedTool(id, files, options = {}) {
  const file = files[0];
  const bytes = new Uint8Array(await file.arrayBuffer());
  const base = file.name.replace(/\.pdf$/i, '') || 'document';

  if (id === 'pdf-to-image') {
    const pages = await renderPages(bytes);
    const entries = [];
    for (let i = 0; i < pages.length; i += 1) {
      const blob = await canvasBlob(pages[i].canvas, options.format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
      entries.push({ name: `${base}-page-${i + 1}.${options.format || 'png'}`, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    return { data: createZip(entries), name: `${base}-images.zip`, mime: 'application/zip' };
  }

  if (id === 'unlock') {
    const source = await pdfjsLib.getDocument({ data: bytes.slice(0), password: options.password }).promise;
    const images = [];
    for (let number = 1; number <= source.numPages; number += 1) {
      const page = await source.getPage(number); const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas'); canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: canvas.getContext('2d', { alpha: false }), viewport }).promise;
      images.push({ canvas, width: viewport.width, height: viewport.height });
    }
    await source.destroy();
    return { data: await imagesAsPdf(images), name: `${base}-unlocked.pdf` };
  }

  if (id === 'ocr') {
    const pages = await renderPages(bytes);
    const worker = await createWorker('eng');
    const recognized = [];
    try {
      for (let index = 0; index < pages.length; index += 1) {
        const result = await worker.recognize(pages[index].canvas);
        recognized.push(`Page ${index + 1}\n${result.data.text.trim()}`);
      }
    } finally { await worker.terminate(); }
    return { data: new Blob([recognized.join('\n\n')], { type: 'text/plain;charset=utf-8' }), name: `${base}-ocr.txt`, mime: 'text/plain' };
  }

  if (['pdf-to-text', 'pdf-to-word'].includes(id)) {
    const pages = await extractText(bytes);
    const text = pages.map((page, index) => `Page ${index + 1}\n${page}`).join('\n\n');
    if (id === 'pdf-to-word') {
      const html = `<html><meta charset="utf-8"><body>${pages.map((page, index) => `<h2>Page ${index + 1}</h2><p>${page.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</p>`).join('')}</body></html>`;
      return { data: new Blob([html], { type: 'application/msword' }), name: `${base}.doc`, mime: 'application/msword' };
    }
    return { data: new Blob([text], { type: 'text/plain;charset=utf-8' }), name: `${base}-${id === 'ocr' ? 'ocr' : 'text'}.txt`, mime: 'text/plain' };
  }

  if (id === 'grayscale') {
    const pages = await renderPages(bytes, (context, canvas) => {
      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < image.data.length; i += 4) {
        const gray = image.data[i] * 0.299 + image.data[i + 1] * 0.587 + image.data[i + 2] * 0.114;
        image.data[i] = gray; image.data[i + 1] = gray; image.data[i + 2] = gray;
      }
      context.putImageData(image, 0, 0);
    });
    return { data: await imagesAsPdf(pages), name: `${base}-grayscale.pdf` };
  }

  if (id === 'compare') {
    const other = new Uint8Array(await files[1].arrayBuffer());
    const [left, right] = await Promise.all([extractText(bytes), extractText(other)]);
    const lines = [`PDF comparison`, `${file.name}: ${left.length} pages`, `${files[1].name}: ${right.length} pages`, ''];
    const count = Math.max(left.length, right.length);
    for (let i = 0; i < count; i += 1) lines.push(`Page ${i + 1}: ${left[i] === right[i] ? 'No text differences' : 'Different'}`);
    return { data: new Blob([lines.join('\n')], { type: 'text/plain' }), name: 'pdf-comparison.txt', mime: 'text/plain' };
  }

  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: id === 'repair' });
  if (id === 'crop') {
    const margin = Math.max(0, Number(options.margin) || 0);
    pdf.getPages().forEach((page) => { const { width, height } = page.getSize(); page.setCropBox(margin, margin, Math.max(1, width - margin * 2), Math.max(1, height - margin * 2)); });
  } else if (id === 'metadata') {
    if (options.title) pdf.setTitle(options.title); if (options.author) pdf.setAuthor(options.author);
    if (options.subject) pdf.setSubject(options.subject); if (options.keywords) pdf.setKeywords(options.keywords.split(',').map((value) => value.trim()).filter(Boolean));
  } else if (id === 'header-footer') {
    const font = await pdf.embedFont(StandardFonts.Helvetica); const text = options.text || 'Document';
    pdf.getPages().forEach((page, index) => { const { width, height } = page.getSize(); page.drawText(text.replace('{page}', String(index + 1)), { x: 36, y: options.position === 'header' ? height - 28 : 20, size: 10, font, color: rgb(0.25, 0.25, 0.25) }); });
  } else if (id === 'background') {
    const color = (options.color || '#f5f1e8').replace('#', ''); const n = parseInt(color, 16);
    const fill = rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    const pages = [...pdf.getPages()];
    for (let i = 0; i < pages.length; i += 1) { const embedded = await pdf.embedPage(pages[i]); const { width, height } = pages[i].getSize(); const replacement = pdf.insertPage(i, [width, height]); replacement.drawRectangle({ x: 0, y: 0, width, height, color: fill }); replacement.drawPage(embedded); pdf.removePage(i + 1); }
  } else if (id === 'flatten') {
    try { pdf.getForm().flatten(); } catch { /* Document has no form fields. */ }
  } else if (id === 'fill-forms') {
    const form = pdf.getForm();
    form.getFields().forEach((field) => { if (typeof field.setText === 'function') field.setText(options.value || ''); });
    form.updateFieldAppearances();
  }
  return { data: await pdf.save(), name: `${base}-${id}.pdf` };
}
