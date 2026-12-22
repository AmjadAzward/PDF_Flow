import { PDFDocument, StandardFonts } from 'pdf-lib';
import { hexToRgb } from './utils';
import { createYielder } from './yieldToBrowser';

// Adds a page number to every page of a PDF, entirely in the browser via pdf-lib.
// `opts`:
//   position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left'
//   format: 'plain' | 'page' | 'pageOf' | 'of'
//   start (number), fontSize, margin (points), color (hex)

const MARGIN_DEFAULT = 28;

const POSITIONS = {
  'bottom-center': { side: 'bottom', align: 'center' },
  'bottom-right': { side: 'bottom', align: 'right' },
  'bottom-left': { side: 'bottom', align: 'left' },
  'top-center': { side: 'top', align: 'center' },
  'top-right': { side: 'top', align: 'right' },
  'top-left': { side: 'top', align: 'left' },
};

function formatLabel(fmt, n, total) {
  switch (fmt) {
    case 'page': return `Page ${n}`;
    case 'pageOf': return `Page ${n} of ${total}`;
    case 'of': return `${n} of ${total}`;
    default: return `${n}`;
  }
}

export async function addPageNumbers(bytes, opts, onProgress) {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;
  const start = Math.max(1, Math.round(opts.start ?? 1));
  const size = Math.max(6, opts.fontSize ?? 12);
  const margin = Math.max(0, opts.margin ?? MARGIN_DEFAULT);
  const color = hexToRgb(opts.color || '#4b5563');
  const pos = POSITIONS[opts.position] || POSITIONS['bottom-center'];

  const yieldToBrowser = createYielder();
  for (let i = 0; i < total; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();
    const label = formatLabel(opts.format, start + i, total);
    const tw = font.widthOfTextAtSize(label, size);

    let x;
    if (pos.align === 'center') x = (width - tw) / 2;
    else if (pos.align === 'right') x = width - tw - margin;
    else x = margin;

    const y = pos.side === 'bottom' ? margin : height - size - margin;
    page.drawText(label, { x, y, size, font, color });
    onProgress?.((i + 1) / total);
    await yieldToBrowser();
  }

  return new Uint8Array(await doc.save({ useObjectStreams: true }));
}