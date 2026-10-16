import { uid } from './utils';
import { cssFont, LINE_HEIGHT } from './fonts';

// All element coordinates are PDF points relative to the page's top-left
// corner (as displayed with its built-in rotation), independent of zoom.

export const DEFAULT_TOOL_SETTINGS = {
  text: { fontFamily: 'Helvetica', fontSize: 16, color: '#111827' },
  draw: { color: '#1d4ed8', width: 3, opacity: 1 },
  highlight: { color: '#facc15', opacity: 0.4 },
  shape: { shape: 'rect', fill: 'transparent', stroke: '#e5484d', strokeWidth: 2, opacity: 1 },
  redact: { fill: '#111827', opacity: 1 },
};

let measureCtx;
// Width of one line of text, including optional letter/word spacing (used to
// keep replaced PDF text as wide as the original, e.g. justified lines).
export function textWidth(el, str = el.text) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  measureCtx.font = cssFont(el);
  const spaces = (str.match(/ /g) || []).length;
  return measureCtx.measureText(str).width + (el.letterSpacing || 0) * str.length + (el.wordSpacing || 0) * spaces;
}

export function withTextMetrics(el) {
  const lines = el.text.split('\n');
  const w = Math.max(el.fontSize * 0.5, ...lines.map((l) => textWidth(el, l)));
  return { ...el, w: Math.ceil(w + 1), h: lines.length * el.fontSize * LINE_HEIGHT };
}

export function createText(p, s) {
  return withTextMetrics({
    id: uid(), type: 'text', x: p.x, y: p.y - s.fontSize * 0.6, text: 'Type here',
    bold: false, italic: false, underline: false, align: 'left', opacity: 1, rotation: 0, ...s,
  });
}

export function createImage(type, src, natW, natH, page) {
  const w = Math.min(page.w * (type === 'signature' ? 0.3 : 0.5), natW);
  const h = (w * natH) / natW;
  return { id: uid(), type, src, x: (page.w - w) / 2, y: (page.h - h) / 2, w, h, opacity: 1, rotation: 0 };
}

const rectFrom = (a, b) => ({
  x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y),
});

export function createHighlight(a, b, s) {
  const r = rectFrom(a, b);
  if (r.w < 4 || r.h < 4) return null;
  return { id: uid(), type: 'highlight', ...r, color: s.color, opacity: s.opacity, rotation: 0 };
}

export function createShape(a, b, s) {
  const isLine = s.shape === 'line' || s.shape === 'arrow';
  const tiny = Math.hypot(b.x - a.x, b.y - a.y) < 4;
  const r = tiny ? { x: a.x, y: a.y, w: 120, h: isLine ? 1 : 80 } : rectFrom(a, b);
  return {
    id: uid(), type: 'shape', shape: s.shape, ...r, h: Math.max(r.h, 1), w: Math.max(r.w, 1),
    flipX: b.x < a.x, flipY: b.y < a.y, fill: isLine ? 'transparent' : s.fill,
    stroke: s.stroke, strokeWidth: s.strokeWidth, opacity: s.opacity, rotation: 0,
  };
}

export function createDrawing(points, s) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const pad = s.width / 2;
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  const w = Math.max(...xs) - x + pad;
  const h = Math.max(...ys) - y + pad;
  return {
    id: uid(), type: 'draw', x, y, w, h, vw: w, vh: h,
    pts: points.map(([px, py]) => [px - x, py - y]),
    color: s.color, width: s.width, opacity: s.opacity, rotation: 0,
  };
}

// Redactions are opaque rectangles drawn over content. (The covered text stays
// in the underlying PDF — this is a visual cover, not secure content removal.)
export function createRedaction(a, b, s) {
  const r = rectFrom(a, b);
  if (r.w < 4 || r.h < 4) return null;
  return {
    id: uid(), type: 'shape', shape: 'rect', ...r,
    fill: s.fill, stroke: 'transparent', strokeWidth: 0, opacity: s.opacity ?? 1, rotation: 0,
  };
}

export function createWatermark(page, s) {
  const el = withTextMetrics({
    id: uid(), type: 'text', text: s.text, x: 0, y: 0,
    fontFamily: 'Helvetica', fontSize: s.fontSize, bold: true, italic: false,
    underline: false, align: 'left', color: s.color, opacity: s.opacity, rotation: s.rotation,
  });
  return { ...el, x: (page.w - el.w) / 2, y: (page.h - el.h) / 2 };
}

export function createPageNumber(page, num, s) {
  const el = withTextMetrics({
    id: uid(), type: 'text', text: String(num), x: 0, y: 0,
    fontFamily: 'Helvetica', fontSize: s.fontSize, bold: false, italic: false,
    underline: false, align: 'left', color: s.color, opacity: 1, rotation: 0,
  });
  const horiz = s.position.endsWith('left') ? 'left' : s.position.endsWith('right') ? 'right' : 'center';
  const x = horiz === 'center' ? (page.w - el.w) / 2 : horiz === 'right' ? page.w - el.w - 36 : 36;
  const y = s.position.startsWith('top') ? 28 : page.h - el.h - 28;
  return { ...el, x, y, isPageNumber: true, pageNumberPosition: s.position };
}

export const cloneElement = (el, offset = 12) => ({ ...el, id: uid(), x: el.x + offset, y: el.y + offset });
