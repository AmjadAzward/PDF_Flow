import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import { createWorker } from 'tesseract.js';
import { createZip } from '@/lib/pdf/zip';
import { loadPdfJs, pdfjsLib } from '@/lib/pdf/pdfjs';
import { sanitizePdf } from '@/lib/pdf/sanitizePdf';
import { batesNumberPdf, invertPdf, nUpPdf, resizePdf } from '@/lib/pdf/layoutTools';

async function renderPages(bytes, transform, onProgress, signal) {
  const source = await loadPdfJs(bytes);
  const images = [];
  try {
    for (let number = 1; number <= source.numPages; number += 1) {
      signal?.throwIfAborted();
      const page = await source.getPage(number);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext('2d', { alpha: false });
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      try {
        await page.render({ canvasContext: context, viewport }).promise;
        transform?.(context, canvas);
        images.push({ canvas, width: viewport.width, height: viewport.height });
      } catch (err) {
        canvas.width = 0;
        throw err;
      } finally {
        page.cleanup();
      }
      onProgress?.(Math.round((number / source.numPages) * 100));
    }
    return images;
  } catch (err) {
    images.forEach(({ canvas }) => { canvas.width = 0; });
    throw err;
  } finally {
    await source.loadingTask.destroy();
  }
}

function canvasBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to export page image.'))), type, quality);
  });
}

async function imagesAsPdf(images) {
  if (!images.length) throw new Error('This PDF has no pages.');
  let output;
  images.forEach(({ canvas, width, height }) => {
    const orientation = width > height ? 'landscape' : 'portrait';
    if (!output) output = new jsPDF({ orientation, unit: 'pt', format: [width, height], compress: true });
    else output.addPage([width, height], orientation);
    output.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, width, height, undefined, 'FAST');
    canvas.width = 0;
  });
  return new Uint8Array(output.output('arraybuffer'));
}

async function extractText(bytes) {
  const source = await loadPdfJs(bytes);
  try {
    const pages = [];
    for (let number = 1; number <= source.numPages; number += 1) {
      const page = await source.getPage(number);
      try {
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => item.str).join(' '));
      } finally {
        page.cleanup();
      }
    }
    return pages;
  } finally {
    await source.loadingTask.destroy();
  }
}

async function searchableOcr(bytes, language = 'eng', onProgress, signal) {
  const pages = await renderPages(bytes, null, (p) => onProgress?.(Math.round(p * 0.35)), signal);
  const worker = await createWorker(language || 'eng');
  const output = await PDFDocument.create();
  const font = await output.embedFont(StandardFonts.Helvetica);
  try {
    for (let i = 0; i < pages.length; i += 1) {
      signal?.throwIfAborted();
      const { canvas, width, height } = pages[i];
      const result = await worker.recognize(canvas);
      const image = await output.embedJpg(canvas.toDataURL('image/jpeg', 0.9));
      const page = output.addPage([width, height]);
      page.drawImage(image, { x: 0, y: 0, width, height });
      const words = result.data.text.replace(/\s+/g, ' ').trim().match(/.{1,90}(?:\s|$)/g) || [];
      words.slice(0, 120).forEach((line, index) => page.drawText(line.trim(), { x: 8, y: Math.max(4, height - 12 - index * 7), size: 6, font, opacity: 0 }));
      onProgress?.(Math.round(35 + ((i + 1) / Math.max(1, pages.length)) * 60));
    }
  } finally {
    pages.forEach(({ canvas }) => { canvas.width = 0; });
    await worker.terminate();
  }
  const result = await output.save();
  onProgress?.(100);
  return result;
}

async function cleanPdf(input, settings = {}) {
  const pdf = await PDFDocument.load(input, { ignoreEncryption: settings.repair });
  if (settings.flatten) { try { pdf.getForm().flatten(); } catch { /* no form */ } }
  if (settings.sanitize) sanitizePdf(pdf);
  return pdf.save({ useObjectStreams: true });
}

export async function runAdvancedTool(id, files, options = {}, { onProgress, signal } = {}) {
  const file = files[0];
  const bytes = new Uint8Array(await file.arrayBuffer());
  const base = file.name.replace(/\.pdf$/i, '') || 'document';

  if (id === 'resize') {
    const data = await resizePdf(bytes, options, onProgress, signal);
    return { data, name: `${base}-${options.size || 'a4'}.pdf` };
  }

  if (id === 'n-up') {
    const data = await nUpPdf(bytes, {
      perSheet: Number(options.perSheet) || 2,
      border: options.border !== false,
      orientation: options.orientation || 'auto',
    }, onProgress, signal);
    return { data, name: `${base}-${Number(options.perSheet) || 2}up.pdf` };
  }

  if (id === 'invert') {
    const data = await invertPdf(bytes, onProgress, signal);
    return { data, name: `${base}-dark.pdf` };
  }

  if (id === 'bates') {
    let nextStart = Math.max(0, Math.round(Number(options.start) || 1));
    if (files.length === 1) {
      const result = await batesNumberPdf(bytes, { ...options, start: nextStart }, onProgress, signal);
      return { data: result.bytes, name: `${base}-bates.pdf` };
    }
    const entries = [];
    for (let i = 0; i < files.length; i += 1) {
      signal?.throwIfAborted();
      const input = new Uint8Array(await files[i].arrayBuffer());
      const res = await batesNumberPdf(input, { ...options, start: nextStart }, (p) => {
        onProgress?.(Math.round(((i + p / 100) / files.length) * 100));
      }, signal);
      nextStart = res.nextStart;
      entries.push({ name: `${files[i].name.replace(/\.pdf$/i, '')}-bates.pdf`, data: res.bytes });
    }
    return { data: createZip(entries), name: 'bates-numbered.zip', mime: 'application/zip' };
  }

  if (id === 'pdf-to-image') {
    const pages = await renderPages(bytes, null, (p) => onProgress?.(Math.round(p * 0.7)), signal);
    const entries = [];
    try {
      for (let i = 0; i < pages.length; i += 1) {
        signal?.throwIfAborted();
        const blob = await canvasBlob(pages[i].canvas, options.format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
        entries.push({ name: `${base}-page-${i + 1}.${options.format || 'png'}`, data: new Uint8Array(await blob.arrayBuffer()) });
        onProgress?.(Math.round(70 + ((i + 1) / Math.max(1, pages.length)) * 30));
      }
    } finally {
      pages.forEach(({ canvas }) => { canvas.width = 0; });
    }
    return { data: createZip(entries), name: `${base}-images.zip`, mime: 'application/zip' };
  }

  if (id === 'unlock') {
    const source = await pdfjsLib.getDocument({ data: bytes.slice(0), password: options.password }).promise;
    const images = [];
    try {
      for (let number = 1; number <= source.numPages; number += 1) {
        signal?.throwIfAborted();
        const page = await source.getPage(number);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d', { alpha: false });
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        try {
          await page.render({ canvasContext: context, viewport }).promise;
          images.push({ canvas, width: viewport.width, height: viewport.height });
        } catch (err) {
          canvas.width = 0;
          throw err;
        } finally {
          page.cleanup();
        }
        onProgress?.(Math.round((number / source.numPages) * 90));
      }
      const data = await imagesAsPdf(images);
      onProgress?.(100);
      return { data, name: `${base}-unlocked.pdf` };
    } finally {
      images.forEach(({ canvas }) => { canvas.width = 0; });
      await source.loadingTask.destroy();
    }
  }

  if (id === 'ocr') {
    const pages = await renderPages(bytes, null, (p) => onProgress?.(Math.round(p * 0.35)), signal);
    const worker = await createWorker(options.language || 'eng');
    const recognized = [];
    try {
      for (let index = 0; index < pages.length; index += 1) {
        signal?.throwIfAborted();
        const result = await worker.recognize(pages[index].canvas);
        recognized.push(`Page ${index + 1}\n${result.data.text.trim()}`);
        onProgress?.(Math.round(35 + ((index + 1) / Math.max(1, pages.length)) * 65));
      }
    } finally {
      pages.forEach(({ canvas }) => { canvas.width = 0; });
      await worker.terminate();
    }
    return { data: new Blob([recognized.join('\n\n')], { type: 'text/plain;charset=utf-8' }), name: `${base}-ocr.txt`, mime: 'text/plain' };
  }

  if (id === 'searchable-ocr') return { data: await searchableOcr(bytes, options.language, onProgress, signal), name: `${base}-searchable.pdf` };

  if (id === 'pdf-to-csv') {
    const pages = await extractText(bytes);
    const escape = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = ['Page,Text', ...pages.map((text, index) => `${index + 1},${escape(text)}`)].join('\r\n');
    return { data: new Blob([csv], { type: 'text/csv;charset=utf-8' }), name: `${base}.csv`, mime: 'text/csv' };
  }

  if (id === 'batch' || id === 'workflow') {
    const entries = [];
    for (let i = 0; i < files.length; i += 1) {
      signal?.throwIfAborted();
      const item = files[i];
      const input = new Uint8Array(await item.arrayBuffer());
      const settings = id === 'batch'
        ? { [options.operation || 'sanitize']: true, flatten: options.operation === 'sanitize' }
        : { sanitize: options.sanitize !== false, flatten: options.flatten !== false, repair: options.repair !== false };
      entries.push({ name: `${item.name.replace(/\.pdf$/i, '')}-processed.pdf`, data: new Uint8Array(await cleanPdf(input, settings)) });
      onProgress?.(Math.round(((i + 1) / files.length) * 100));
    }
    return { data: createZip(entries), name: `${id}-results.zip`, mime: 'application/zip' };
  }

  if (id === 'smart-redact') {
    if (!options.term?.trim()) throw new Error('Enter text to redact.');
    const source = await loadPdfJs(bytes);
    const output = await PDFDocument.create();
    const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s/g, '');
    const needle = normalize(options.term);
    if (!needle) throw new Error('Enter searchable text.');
    let matches = 0;
    try {
      for (let number = 1; number <= source.numPages; number++) {
        const page = await source.getPage(number);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d', { alpha: false });
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        try {
          await page.render({ canvasContext: context, viewport }).promise;
          const content = await page.getTextContent();
          let text = '';
          const spans = [];
          for (const item of content.items) {
            if (!item.str) continue;
            const start = text.length;
            text += normalize(item.str);
            spans.push({ item, start, end: text.length });
          }
          const covered = new Set();
          let cursor = 0;
          for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) {
            while (cursor < spans.length && spans[cursor].end <= at) cursor++;
            for (let i = cursor; i < spans.length && spans[i].start < at + needle.length; i++) covered.add(spans[i].item);
          }
          for (const item of covered) {
            const [a, b, c, d, x, y] = pdfjsLib.Util.transform(viewport.transform, item.transform);
            const height = Math.max(8, Math.hypot(c, d));
            context.save();
            context.translate(x, y);
            context.rotate(Math.atan2(b, a));
            context.fillStyle = '#000';
            context.fillRect(-3, -height * 1.25 - 2, Math.max(8, item.width * viewport.scale) + 6, height * 1.75 + 4);
            context.restore();
            matches++;
          }
          const image = await output.embedPng(canvas.toDataURL('image/png'));
          const size = page.getViewport({ scale: 1 });
          output.addPage([size.width, size.height]).drawImage(image, { width: size.width, height: size.height });
        } finally {
          canvas.width = 0;
          page.cleanup();
        }
      }
      if (!matches) throw new Error('No searchable matches. Use the manual Redact tool for scanned text.');
      return { data: await output.save(), name: `${base}-redacted.pdf` };
    } finally {
      await source.loadingTask.destroy();
    }
  }

  if (['pdf-to-text', 'pdf-to-word'].includes(id)) {
    const pages = await extractText(bytes);
    const text = pages.map((page, index) => `Page ${index + 1}\n${page}`).join('\n\n');
    if (id === 'pdf-to-word') {
      const html = `<html><meta charset="utf-8"><body>${pages.map((page, index) => `<h2>Page ${index + 1}</h2><p>${page.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</p>`).join('')}</body></html>`;
      return { data: new Blob([html], { type: 'application/msword' }), name: `${base}.doc`, mime: 'application/msword' };
    }
    return { data: new Blob([text], { type: 'text/plain;charset=utf-8' }), name: `${base}-text.txt`, mime: 'text/plain' };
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
    if (!files[1]) throw new Error('Choose two PDF files to compare.');
    const other = new Uint8Array(await files[1].arrayBuffer());
    const [left, right] = await Promise.all([extractText(bytes), extractText(other)]);
    const lines = [`PDF comparison`, `${file.name}: ${left.length} pages`, `${files[1].name}: ${right.length} pages`, ''];
    const count = Math.max(left.length, right.length);
    for (let i = 0; i < count; i += 1) {
      if (left[i] === right[i]) { lines.push(`Page ${i + 1}: No text differences`); continue; }
      const leftWords = new Set((left[i] || '').split(/\s+/).filter(Boolean)); const rightWords = new Set((right[i] || '').split(/\s+/).filter(Boolean));
      const removed = [...leftWords].filter((word) => !rightWords.has(word)).slice(0, 40);
      const added = [...rightWords].filter((word) => !leftWords.has(word)).slice(0, 40);
      lines.push(`Page ${i + 1}: Different`, `  Removed: ${removed.join(' ') || '—'}`, `  Added: ${added.join(' ') || '—'}`);
    }
    return { data: new Blob([lines.join('\n')], { type: 'text/plain' }), name: 'pdf-comparison.txt', mime: 'text/plain' };
  }

  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: id === 'repair' });
  if (id === 'crop') {
    const requested = Math.max(0, Number(options.margin) || 0);
    pdf.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      const marginX = Math.min(requested, Math.max(0, (width - 1) / 2));
      const marginY = Math.min(requested, Math.max(0, (height - 1) / 2));
      page.setCropBox(marginX, marginY, Math.max(1, width - marginX * 2), Math.max(1, height - marginY * 2));
    });
  } else if (id === 'metadata') {
    if (options.title) pdf.setTitle(options.title); if (options.author) pdf.setAuthor(options.author);
    if (options.subject) pdf.setSubject(options.subject); if (options.keywords) pdf.setKeywords(options.keywords.split(',').map((value) => value.trim()).filter(Boolean));
  } else if (id === 'header-footer') {
    const font = await pdf.embedFont(StandardFonts.Helvetica); const text = options.text || 'Document';
    pdf.getPages().forEach((page, index) => { const { width, height } = page.getSize(); page.drawText(text.replaceAll('{page}', String(index + 1)), { x: 36, y: options.position === 'header' ? height - 28 : 20, size: 10, font, color: rgb(0.25, 0.25, 0.25) }); });
  } else if (id === 'background') {
    const raw = String(options.color || '#f5f1e8').trim().replace(/^#/, '');
    const hex = /^[0-9a-f]{3}$/i.test(raw) ? raw.replace(/(.)/g, '$1$1') : /^[0-9a-f]{6}$/i.test(raw) ? raw : 'f5f1e8';
    const n = parseInt(hex, 16);
    const fill = rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    const pages = [...pdf.getPages()];
    for (let i = 0; i < pages.length; i += 1) { const embedded = await pdf.embedPage(pages[i]); const { width, height } = pages[i].getSize(); const replacement = pdf.insertPage(i, [width, height]); replacement.drawRectangle({ x: 0, y: 0, width, height, color: fill }); replacement.drawPage(embedded); pdf.removePage(i + 1); }
  } else if (id === 'flatten') {
    try { pdf.getForm().flatten(); } catch { /* Document has no form fields. */ }
  } else if (id === 'fill-forms') {
    const form = pdf.getForm();
    form.getFields().forEach((field) => { if (typeof field.setText === 'function') field.setText(options.value || ''); });
    form.updateFieldAppearances();
  } else if (id === 'sanitize') {
    try { pdf.getForm().flatten(); } catch { /* no form fields */ }
    sanitizePdf(pdf);
  } else if (id === 'pdf-a') {
    pdf.setProducer('PdfFlow archive-ready export'); pdf.setCreator('PdfFlow');
    pdf.setKeywords(['archive-ready', 'PdfFlow']);
    const normalized = await pdf.save({ useObjectStreams: true });
    const report = new TextEncoder().encode('PdfFlow archive compatibility report\nMetadata normalized: yes\nStructure rebuilt: yes\nFormal PDF/A certification: not claimed\n');
    return { data: createZip([{ name: `${base}-archive-ready.pdf`, data: normalized }, { name: 'compatibility-report.txt', data: report }]), name: `${base}-archive-ready.zip`, mime: 'application/zip' };
  }
  return { data: await pdf.save(), name: `${base}-${id}.pdf` };
}
