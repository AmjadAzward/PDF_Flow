import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import { hexToRgb } from './utils';
import { createYielder } from './yieldToBrowser';

// Applies a text or image (logo) watermark to every page of a PDF, entirely
// in the browser via pdf-lib. Coordinates use pdf-lib's bottom-left origin.
// `opts`:
//   type: 'text' | 'image'
//   --- text ---
//   text, fontSize, color (hex), opacity (0-1), rotation (deg), position
//   --- image ---
//   imageBytes (Uint8Array), imageType ('png'|'jpg'), imageScale (fraction of page width), opacity, position
// position: 'center' | 'tile' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

const MARGIN = 36; // 0.5in

function centeredRotated(width, height, tw, size, rotationDeg) {
  // Place the text's geometric center at the page center, accounting for the
  // rotation pivot (which is the text's baseline start in pdf-lib).
  const th = Math.max(size, size * 0.7);
  const dx = tw / 2;
  const dy = th * 0.35;
  const t = (rotationDeg * Math.PI) / 180;
  const x = width / 2 - dx * Math.cos(t) + dy * Math.sin(t);
  const y = height / 2 - dx * Math.sin(t) - dy * Math.cos(t);
  return { x, y };
}

function cornerPos(width, height, tw, position) {
  switch (position) {
    case 'top-left': return { x: MARGIN, y: height - sizeGlobal - MARGIN };
    case 'top-right': return { x: width - tw - MARGIN, y: height - sizeGlobal - MARGIN };
    case 'bottom-left': return { x: MARGIN, y: MARGIN };
    case 'bottom-right': return { x: width - tw - MARGIN, y: MARGIN };
    default: return { x: (width - tw) / 2, y: (height - sizeGlobal) / 2 };
  }
}

let sizeGlobal = 48;

export async function watermarkPdf(bytes, opts, onProgress) {
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();
  const total = pages.length;
  const yieldToBrowser = createYielder();
  const opacity = Math.min(Math.max(opts.opacity ?? 0.3, 0), 1);

  if (opts.type === 'image' && opts.imageBytes) {
    const img = opts.imageType === 'png'
      ? await doc.embedPng(opts.imageBytes)
      : await doc.embedJpg(opts.imageBytes);
    const scale = Math.min(Math.max(opts.imageScale ?? 0.3, 0.05), 1);
    for (let i = 0; i < total; i++) {
      const page = pages[i];
      const { width, height } = page.getSize();
      const iw = width * scale;
      const ih = (img.height / img.width) * iw;
      let x, y;
      switch (opts.position) {
        case 'top-left': x = MARGIN; y = height - ih - MARGIN; break;
        case 'top-right': x = width - iw - MARGIN; y = height - ih - MARGIN; break;
        case 'bottom-left': x = MARGIN; y = MARGIN; break;
        case 'bottom-right': x = width - iw - MARGIN; y = MARGIN; break;
        default: x = (width - iw) / 2; y = (height - ih) / 2;
      }
      page.drawImage(img, { x, y, width: iw, height: ih, opacity });
      onProgress?.((i + 1) / total);
      await yieldToBrowser();
    }
  } else {
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const text = opts.text || 'CONFIDENTIAL';
    const size = Math.max(8, opts.fontSize ?? 48);
    sizeGlobal = size;
    const color = hexToRgb(opts.color || '#9ca3af');
    const rotation = degrees(opts.rotation ?? 45);
    const tw = font.widthOfTextAtSize(text, size);

    for (let i = 0; i < total; i++) {
      const page = pages[i];
      const { width, height } = page.getSize();

      if (opts.position === 'tile') {
        const stepX = Math.max(tw + 80, 220);
        const stepY = Math.max(size + 60, 140);
        for (let yy = -stepY; yy < height + stepY; yy += stepY) {
          for (let xx = -stepX; xx < width + stepX; xx += stepX) {
            page.drawText(text, { x: xx, y: yy, size, font, color, rotate: rotation, opacity });
          }
        }
      } else if (opts.position === 'center') {
        const p = centeredRotated(width, height, tw, size, opts.rotation ?? 45);
        page.drawText(text, { x: p.x, y: p.y, size, font, color, rotate: rotation, opacity });
      } else {
        const p = cornerPos(width, height, tw, opts.position);
        page.drawText(text, { x: p.x, y: p.y, size, font, color, opacity });
      }
      onProgress?.((i + 1) / total);
      await yieldToBrowser();
    }
  }

  return new Uint8Array(await doc.save({ useObjectStreams: true }));
}