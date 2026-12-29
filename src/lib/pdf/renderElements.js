import { cssFont, LINE_HEIGHT } from './fonts';
import { lineEndpoints, arrowHead, arrowSize } from './geometry';
import { loadImage } from './utils';

function drawText(ctx, el) {
  ctx.font = cssFont(el);
  ctx.letterSpacing = `${el.letterSpacing || 0}px`;
  ctx.wordSpacing = `${el.wordSpacing || 0}px`;
  ctx.fillStyle = el.color;
  // Use a true baseline (alphabetic) at the same vertical offset the live CSS
  // editor renders (line-height 1.25 → leading-top 0.125em + ~0.8em ascent ≈
  // 0.92em from the element's top). The previous 'middle' baseline landed the
  // glyphs ~0.2em lower than both the editor preview and the original PDF
  // text, leaving a visible gap above the line.
  ctx.textBaseline = 'alphabetic';
  const lh = el.fontSize * LINE_HEIGHT;
  const baseline = el.fontSize * 0.92;
  const lines = el.text.split('\n');
  lines.forEach((line, i) => {
    const y = i * lh + baseline;
    const words = line.trim().split(/\s+/).filter(Boolean);
    if (el.align === 'justify' && i < lines.length - 1 && words.length > 1) {
      const wordsWidth = words.reduce((sum, w) => sum + ctx.measureText(w).width, 0);
      const gap = (el.w - wordsWidth) / (words.length - 1);
      let cx = 0;
      words.forEach((w) => {
        ctx.fillText(w, cx, y);
        cx += ctx.measureText(w).width + gap;
      });
      if (el.underline) ctx.fillRect(0, y + el.fontSize * 0.08, el.w, Math.max(0.75, el.fontSize / 16));
      return;
    }
    const lw = ctx.measureText(line).width;
    const x = el.align === 'center' ? (el.w - lw) / 2 : el.align === 'right' ? el.w - lw : 0;
    ctx.fillText(line, x, y);
    if (el.underline) ctx.fillRect(x, y + el.fontSize * 0.08, lw, Math.max(0.75, el.fontSize / 16));
  });
}

async function drawImage(ctx, el) {
  const img = await loadImage(el.src);
  ctx.drawImage(img, 0, 0, el.w, el.h);
}

function drawShape(ctx, el) {
  const sw = el.strokeWidth;
  ctx.lineWidth = sw;
  ctx.strokeStyle = el.stroke;
  ctx.fillStyle = el.fill;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (el.shape === 'rect') ctx.rect(sw / 2, sw / 2, Math.max(0, el.w - sw), Math.max(0, el.h - sw));
  else if (el.shape === 'ellipse') {
    ctx.ellipse(el.w / 2, el.h / 2, Math.max(0, (el.w - sw) / 2), Math.max(0, (el.h - sw) / 2), 0, 0, Math.PI * 2);
  } else {
    const l = lineEndpoints(el);
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    if (sw > 0) ctx.stroke();
    if (el.shape === 'arrow') {
      const [a, b, c] = arrowHead(l, arrowSize(el));
      ctx.beginPath();
      ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath();
      ctx.fillStyle = el.stroke;
      ctx.fill();
    }
    return;
  }
  if (el.fill !== 'transparent') ctx.fill();
  if (sw > 0) ctx.stroke();
}

function drawPath(ctx, el) {
  ctx.lineWidth = el.width;
  ctx.strokeStyle = el.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  el.pts.forEach(([px, py], i) => {
    const x = (px * el.w) / el.vw;
    const y = (py * el.h) / el.vh;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.stroke();
}

function drawHighlight(ctx, el) {
  ctx.fillStyle = el.color;
  ctx.fillRect(0, 0, el.w, el.h);
}

const DRAWERS = { text: drawText, image: drawImage, signature: drawImage, shape: drawShape, draw: drawPath, highlight: drawHighlight };

// Rasterizes a page's overlay elements onto a transparent canvas.
export async function renderElementsToCanvas(elements, w, h, scale) {
  // Ensure PDF.js embedded @font-face registrations have finished loading
  // before Canvas resolves font names for the exported overlay.
  if (document.fonts?.ready) await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  for (const el of elements) {
    ctx.save();
    ctx.globalAlpha = el.opacity ?? 1;
    ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
    ctx.rotate(((el.rotation || 0) * Math.PI) / 180);
    ctx.translate(-el.w / 2, -el.h / 2);
    await DRAWERS[el.type]?.(ctx, el);
    ctx.restore();
  }
  return canvas;
}
