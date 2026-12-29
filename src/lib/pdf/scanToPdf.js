import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

const loadImage = (file) => new Promise((resolve, reject) => {
  const image = new Image();
  const url = URL.createObjectURL(file);
  image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
  image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Unable to read image')); };
  image.src = url;
});

function filterString(page) {
  const base = `brightness(${page.brightness}%) contrast(${page.contrast}%)`;
  if (page.filter === 'grayscale') return `${base} grayscale(1)`;
  if (page.filter === 'black-white') return `${base} grayscale(1) contrast(180%)`;
  if (page.filter === 'enhance') return `${base} saturate(115%) contrast(115%)`;
  return base;
}

async function renderPage(page) {
  const image = await loadImage(page.file);
  const crop = page.crop || { top: 0, right: 0, bottom: 0, left: 0 };
  const sx = image.naturalWidth * crop.left;
  const sy = image.naturalHeight * crop.top;
  const sw = image.naturalWidth * (1 - crop.left - crop.right);
  const sh = image.naturalHeight * (1 - crop.top - crop.bottom);
  const sideways = Math.abs(page.rotation % 180) === 90;
  const maxDimension = 2200;
  const scale = Math.min(1, maxDimension / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round((sideways ? sh : sw) * scale));
  canvas.height = Math.max(1, Math.round((sideways ? sw : sh) * scale));
  const context = canvas.getContext('2d', { alpha: false });
  context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.filter = filterString(page);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(((page.rotation + (page.skew || 0)) * Math.PI) / 180);
  context.drawImage(image, sx, sy, sw, sh, -sw * scale / 2, -sh * scale / 2, sw * scale, sh * scale);
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Failed to encode scanned page.'))), 'image/jpeg', 0.9);
  });
  canvas.width = 0;
  return new Uint8Array(await blob.arrayBuffer());
}

// Estimates small document tilt (-12° to +12°) using horizontal projection variance.
export async function detectDocumentSkew(file) {
  const image = await loadImage(file);
  const maxSide = 220;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * scale));
  const h = Math.max(1, Math.round(image.naturalHeight * scale));
  const src = document.createElement('canvas');
  src.width = w; src.height = h;
  const sctx = src.getContext('2d', { willReadFrequently: true });
  sctx.fillStyle = '#fff'; sctx.fillRect(0, 0, w, h);
  sctx.drawImage(image, 0, 0, w, h);
  const pixels = sctx.getImageData(0, 0, w, h).data;
  const dark = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i += 1) {
    const lum = pixels[i * 4] * 0.299 + pixels[i * 4 + 1] * 0.587 + pixels[i * 4 + 2] * 0.114;
    dark[i] = lum < 175 ? 1 : 0;
  }
  src.width = 0;

  let bestAngle = 0;
  let bestScore = -1;
  const rowSums = new Float64Array(h);
  for (let deg = -12; deg <= 12; deg += 0.5) {
    const rad = (deg * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    rowSums.fill(0);
    const cx = w / 2;
    const cy = h / 2;
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        if (!dark[y * w + x]) continue;
        const ry = Math.round(-(x - cx) * sin + (y - cy) * cos + cy);
        if (ry >= 0 && ry < h) rowSums[ry] += 1;
      }
    }
    let score = 0;
    for (let y = 0; y < h; y += 1) score += rowSums[y] * rowSums[y];
    if (score > bestScore) { bestScore = score; bestAngle = deg; }
  }
  return Math.abs(bestAngle) < 0.6 ? 0 : Number(bestAngle.toFixed(1));
}

export async function detectDocumentCrop(file) {
  const image = await loadImage(file);
  const size = 240;
  const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const sample = (x, y) => { const i = (y * canvas.width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const corners = [sample(0, 0), sample(canvas.width - 1, 0), sample(0, canvas.height - 1), sample(canvas.width - 1, canvas.height - 1)];
  const background = [0, 1, 2].map((channel) => corners.reduce((sum, color) => sum + color[channel], 0) / corners.length);
  let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
  for (let y = 0; y < canvas.height; y += 2) for (let x = 0; x < canvas.width; x += 2) {
    const color = sample(x, y); const distance = Math.abs(color[0] - background[0]) + Math.abs(color[1] - background[1]) + Math.abs(color[2] - background[2]);
    if (distance > 85) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  }
  if (maxX <= minX || maxY <= minY) return { top: 0, right: 0, bottom: 0, left: 0 };
  const margin = 0.015;
  return {
    left: Math.max(0, Math.min(0.2, minX / canvas.width - margin)),
    top: Math.max(0, Math.min(0.2, minY / canvas.height - margin)),
    right: Math.max(0, Math.min(0.2, 1 - maxX / canvas.width - margin)),
    bottom: Math.max(0, Math.min(0.2, 1 - maxY / canvas.height - margin)),
  };
}

export async function scannedImagesToPdf(pages, watermark, onProgress) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  let logo;
  if (watermark.mode === 'logo' && watermark.logo) {
    const bytes = new Uint8Array(await watermark.logo.arrayBuffer());
    logo = watermark.logo.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
  }
  for (let index = 0; index < pages.length; index += 1) {
    const bytes = await renderPage(pages[index]);
    const image = await pdf.embedJpg(bytes);
    const sheet = pdf.addPage([image.width, image.height]);
    sheet.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    if (watermark.mode === 'text' && watermark.text.trim()) {
      const size = Math.max(22, Math.min(image.width, image.height) / 13);
      const width = font.widthOfTextAtSize(watermark.text.trim(), size);
      sheet.drawText(watermark.text.trim(), { x: (image.width - width) / 2, y: image.height / 2, size, font, color: rgb(0.75, 0.2, 0.1), opacity: watermark.opacity, rotate: degrees(32) });
    }
    if (logo) {
      const scale = Math.min(image.width * 0.22 / logo.width, image.height * 0.14 / logo.height);
      const width = logo.width * scale; const height = logo.height * scale;
      sheet.drawImage(logo, { x: image.width - width - 28, y: 28, width, height, opacity: watermark.opacity });
    }
    onProgress?.((index + 1) / pages.length);
  }
  return pdf.save();
}
