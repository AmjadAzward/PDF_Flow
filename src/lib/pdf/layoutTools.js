import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { loadPdfJs } from './pdfjs';
import { hexToRgb } from './utils';
import { createYielder } from './yieldToBrowser';

export const PAGE_SIZES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
};

function resolveSheetSize(sizeKey, orientation, sourceWidth = 595.28, sourceHeight = 841.89) {
  const [baseW, baseH] = PAGE_SIZES[sizeKey] || PAGE_SIZES.a4;
  if (orientation === 'landscape') return [Math.max(baseW, baseH), Math.min(baseW, baseH)];
  if (orientation === 'portrait') return [Math.min(baseW, baseH), Math.max(baseW, baseH)];
  return sourceWidth > sourceHeight ? [Math.max(baseW, baseH), Math.min(baseW, baseH)] : [Math.min(baseW, baseH), Math.max(baseW, baseH)];
}

export async function resizePdf(bytes, { size = 'a4', fit = 'contain', orientation = 'auto' } = {}, onProgress, signal) {
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const pages = src.getPages();
  const total = pages.length || 1;
  const yieldToBrowser = createYielder();

  for (let i = 0; i < pages.length; i += 1) {
    signal?.throwIfAborted();
    const sourcePage = pages[i];
    const { width: sw, height: sh } = sourcePage.getSize();
    const [tw, th] = resolveSheetSize(size, orientation, sw, sh);
    const embedded = await out.embedPage(sourcePage);
    const scale = fit === 'cover'
      ? Math.max(tw / sw, th / sh)
      : Math.min(tw / sw, th / sh);
    const drawW = sw * scale;
    const drawH = sh * scale;
    const target = out.addPage([tw, th]);
    target.drawPage(embedded, {
      x: (tw - drawW) / 2,
      y: (th - drawH) / 2,
      width: drawW,
      height: drawH,
    });
    onProgress?.(Math.round(((i + 1) / total) * 95));
    await yieldToBrowser();
  }
  signal?.throwIfAborted();
  const result = new Uint8Array(await out.save({ useObjectStreams: true }));
  onProgress?.(100);
  return result;
}

const NUP_GRIDS = {
  2: { cols: 2, rows: 1, defaultOrientation: 'landscape' },
  4: { cols: 2, rows: 2, defaultOrientation: 'portrait' },
  6: { cols: 3, rows: 2, defaultOrientation: 'landscape' },
};

export async function nUpPdf(bytes, { perSheet = 2, border = true, margin = 24, gap = 16, orientation = 'auto' } = {}, onProgress, signal) {
  const count = Number(perSheet);
  const grid = NUP_GRIDS[count] || NUP_GRIDS[2];
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const pages = src.getPages();
  const sheetOrientation = orientation === 'auto' ? grid.defaultOrientation : orientation;
  const [sheetW, sheetH] = resolveSheetSize('a4', sheetOrientation);
  const cellW = (sheetW - margin * 2 - gap * (grid.cols - 1)) / grid.cols;
  const cellH = (sheetH - margin * 2 - gap * (grid.rows - 1)) / grid.rows;
  const totalSheets = Math.max(1, Math.ceil(pages.length / count));
  const yieldToBrowser = createYielder();

  for (let sheetIndex = 0; sheetIndex < totalSheets; sheetIndex += 1) {
    signal?.throwIfAborted();
    const sheet = out.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < count; slot += 1) {
      const pageIndex = sheetIndex * count + slot;
      if (pageIndex >= pages.length) break;
      const sourcePage = pages[pageIndex];
      const { width: sw, height: sh } = sourcePage.getSize();
      const embedded = await out.embedPage(sourcePage);
      const col = slot % grid.cols;
      const row = Math.floor(slot / grid.cols);
      const cellX = margin + col * (cellW + gap);
      const cellY = sheetH - margin - (row + 1) * cellH - row * gap;
      const scale = Math.min(cellW / sw, cellH / sh);
      const drawW = sw * scale;
      const drawH = sh * scale;
      sheet.drawPage(embedded, {
        x: cellX + (cellW - drawW) / 2,
        y: cellY + (cellH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
      if (border) {
        sheet.drawRectangle({
          x: cellX,
          y: cellY,
          width: cellW,
          height: cellH,
          borderWidth: 0.75,
          borderColor: rgb(0.72, 0.72, 0.75),
        });
      }
    }
    onProgress?.(Math.round(((sheetIndex + 1) / totalSheets) * 95));
    await yieldToBrowser();
  }
  signal?.throwIfAborted();
  const result = new Uint8Array(await out.save({ useObjectStreams: true }));
  onProgress?.(100);
  return result;
}

export async function batesNumberPdf(bytes, opts = {}, onProgress, signal) {
  const {
    prefix = 'DOC-',
    suffix = '',
    start = 1,
    digits = 4,
    position = 'bottom-right',
    fontSize = 10,
    margin = 24,
    color = '#374151',
  } = opts;
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();
  const total = pages.length || 1;
  const safeDigits = Math.min(10, Math.max(1, Math.round(Number(digits) || 4)));
  const safeStart = Math.max(0, Math.round(Number(start) || 1));
  const safeSize = Math.min(48, Math.max(6, Number(fontSize) || 10));
  const safeMargin = Math.max(4, Number(margin) || 24);
  const fill = hexToRgb(color);
  const yieldToBrowser = createYielder();

  for (let i = 0; i < pages.length; i += 1) {
    signal?.throwIfAborted();
    const page = pages[i];
    const { width, height } = page.getSize();
    const num = String(safeStart + i).padStart(safeDigits, '0');
    const label = `${prefix}${num}${suffix}`;
    const textWidth = font.widthOfTextAtSize(label, safeSize);
    const x = position.endsWith('left')
      ? safeMargin
      : position.endsWith('center')
        ? (width - textWidth) / 2
        : width - textWidth - safeMargin;
    const y = position.startsWith('top') ? height - safeSize - safeMargin : safeMargin;
    page.drawText(label, { x, y, size: safeSize, font, color: fill });
    onProgress?.(Math.round(((i + 1) / total) * 95));
    await yieldToBrowser();
  }
  signal?.throwIfAborted();
  const result = new Uint8Array(await doc.save({ useObjectStreams: true }));
  onProgress?.(100);
  return { bytes: result, nextStart: safeStart + pages.length };
}

export async function invertPdf(bytes, onProgress, signal) {
  const source = await loadPdfJs(bytes);
  try {
    const out = await PDFDocument.create();
    const total = source.numPages || 1;
    for (let i = 1; i <= source.numPages; i += 1) {
      signal?.throwIfAborted();
      const page = await source.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      try {
        await page.render({ canvasContext: ctx, viewport }).promise;
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let p = 0; p < d.length; p += 4) {
          d[p] = 255 - d[p];
          d[p + 1] = 255 - d[p + 1];
          d[p + 2] = 255 - d[p + 2];
        }
        ctx.putImageData(imgData, 0, 0);
        const base64 = canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        const img = await out.embedJpg(base64);
        const size = page.getViewport({ scale: 1 });
        out.addPage([size.width, size.height]).drawImage(img, { x: 0, y: 0, width: size.width, height: size.height });
      } finally {
        canvas.width = 0;
        page.cleanup();
      }
      onProgress?.(Math.round((i / total) * 95));
    }
    signal?.throwIfAborted();
    const result = new Uint8Array(await out.save({ useObjectStreams: true }));
    onProgress?.(100);
    return result;
  } finally {
    await source.loadingTask.destroy();
  }
}

export async function readBookmarks(bytes) {
  const pdf = await loadPdfJs(bytes);
  try {
    const outline = await pdf.getOutline();
    if (!outline?.length) return [];
    const items = [];
    const walk = async (nodes, level) => {
      for (const node of nodes) {
        let pageNumber = 1;
        try {
          let dest = node.dest;
          if (typeof dest === 'string') dest = await pdf.getDestination(dest);
          if (Array.isArray(dest) && dest[0]) {
            const idx = await pdf.getPageIndex(dest[0]);
            pageNumber = idx + 1;
          }
        } catch {
          pageNumber = 1;
        }
        items.push({
          title: String(node.title || 'Untitled').trim(),
          page: Math.min(pdf.numPages, Math.max(1, pageNumber)),
          level,
        });
        if (node.items?.length) await walk(node.items, level + 1);
      }
    };
    await walk(outline, 0);
    return items;
  } finally {
    await pdf.loadingTask.destroy();
  }
}

export async function writeBookmarksPdf(bytes, items) {
  const doc = await PDFDocument.load(bytes);
  const { context, catalog } = doc;
  const pages = doc.getPages();

  if (!items?.length) {
    catalog.delete(PDFName.of('Outlines'));
    return new Uint8Array(await doc.save({ useObjectStreams: true }));
  }

  const rootRef = context.nextRef();
  const entryRefs = items.map(() => context.nextRef());

  items.forEach((item, index) => {
    const pageIndex = Math.min(pages.length - 1, Math.max(0, (Number(item.page) || 1) - 1));
    const pageRef = pages[pageIndex].ref;
    const dest = PDFArray.withContext(context);
    dest.push(pageRef);
    dest.push(PDFName.of('Fit'));

    const dict = PDFDict.withContext(context);
    dict.set(PDFName.of('Title'), PDFString.of(String(item.title || `Bookmark ${index + 1}`)));
    dict.set(PDFName.of('Parent'), rootRef);
    dict.set(PDFName.of('Dest'), dest);
    if (index > 0) dict.set(PDFName.of('Prev'), entryRefs[index - 1]);
    if (index < entryRefs.length - 1) dict.set(PDFName.of('Next'), entryRefs[index + 1]);
    context.assign(entryRefs[index], dict);
  });

  const outlines = PDFDict.withContext(context);
  outlines.set(PDFName.of('Type'), PDFName.of('Outlines'));
  outlines.set(PDFName.of('First'), entryRefs[0]);
  outlines.set(PDFName.of('Last'), entryRefs[entryRefs.length - 1]);
  outlines.set(PDFName.of('Count'), PDFNumber.of(entryRefs.length));
  context.assign(rootRef, outlines);

  catalog.set(PDFName.of('Outlines'), rootRef);
  catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
  return new Uint8Array(await doc.save({ useObjectStreams: true }));
}

export async function renderVisualDiff(leftBytes, rightBytes, pageNumber, { scale = 1.25, threshold = 24 } = {}) {
  const [leftDoc, rightDoc] = await Promise.all([loadPdfJs(leftBytes), loadPdfJs(rightBytes)]);
  try {
    const renderToCanvas = async (doc, num) => {
      if (num > doc.numPages) return null;
      const page = await doc.getPage(num);
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(vp.width);
      canvas.height = Math.ceil(vp.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      page.cleanup();
      return canvas;
    };

    const [leftCanvas, rightCanvas] = await Promise.all([
      renderToCanvas(leftDoc, pageNumber),
      renderToCanvas(rightDoc, pageNumber),
    ]);

    const width = Math.max(leftCanvas?.width || 0, rightCanvas?.width || 0, 1);
    const height = Math.max(leftCanvas?.height || 0, rightCanvas?.height || 0, 1);

    const readPixels = (src) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      if (src) ctx.drawImage(src, 0, 0);
      return ctx.getImageData(0, 0, width, height);
    };

    const leftData = readPixels(leftCanvas);
    const rightData = readPixels(rightCanvas);
    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = width;
    diffCanvas.height = height;
    const diffCtx = diffCanvas.getContext('2d');
    const diffImg = diffCtx.createImageData(width, height);

    let changed = 0;
    const totalPixels = width * height;
    for (let i = 0; i < leftData.data.length; i += 4) {
      const dr = Math.abs(leftData.data[i] - rightData.data[i]);
      const dg = Math.abs(leftData.data[i + 1] - rightData.data[i + 1]);
      const db = Math.abs(leftData.data[i + 2] - rightData.data[i + 2]);
      const diff = (dr + dg + db) / 3;
      if (diff > threshold) {
        changed += 1;
        const leftLum = leftData.data[i] * 0.299 + leftData.data[i + 1] * 0.587 + leftData.data[i + 2] * 0.114;
        const rightLum = rightData.data[i] * 0.299 + rightData.data[i + 1] * 0.587 + rightData.data[i + 2] * 0.114;
        if (leftLum < rightLum) {
          // Removed content -> warm red
          diffImg.data[i] = 220;
          diffImg.data[i + 1] = 38;
          diffImg.data[i + 2] = 38;
        } else {
          // Added content -> bright teal/blue
          diffImg.data[i] = 14;
          diffImg.data[i + 1] = 165;
          diffImg.data[i + 2] = 233;
        }
        diffImg.data[i + 3] = 255;
      } else {
        const gray = Math.round(rightData.data[i] * 0.299 + rightData.data[i + 1] * 0.587 + rightData.data[i + 2] * 0.114);
        const faded = Math.round(255 - (255 - gray) * 0.3);
        diffImg.data[i] = faded;
        diffImg.data[i + 1] = faded;
        diffImg.data[i + 2] = faded;
        diffImg.data[i + 3] = 255;
      }
    }
    diffCtx.putImageData(diffImg, 0, 0);

    const result = {
      leftCount: leftDoc.numPages,
      rightCount: rightDoc.numPages,
      leftUrl: leftCanvas ? leftCanvas.toDataURL('image/png') : null,
      rightUrl: rightCanvas ? rightCanvas.toDataURL('image/png') : null,
      diffUrl: diffCanvas.toDataURL('image/png'),
      diffPercent: totalPixels ? (changed / totalPixels) * 100 : 0,
    };

    if (leftCanvas) leftCanvas.width = 0;
    if (rightCanvas) rightCanvas.width = 0;
    diffCanvas.width = 0;
    return result;
  } finally {
    await Promise.all([leftDoc.loadingTask.destroy(), rightDoc.loadingTask.destroy()]);
  }
}
