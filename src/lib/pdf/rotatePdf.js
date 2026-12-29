import { PDFDocument, degrees } from 'pdf-lib';
import { createYielder } from './yieldToBrowser';

// Rotate every page of a PDF by a given angle in degrees (90, 180, 270).
// Rotates relative to each page's existing rotation so it composes correctly.
export async function rotatePdf(bytes, angle, onProgress) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = doc.getPages();
  const total = pages.length || 1;
  const yieldToBrowser = createYielder();
  for (const [i, page] of pages.entries()) {
    const current = page.getRotation().angle || 0;
    page.setRotation(degrees((((current + angle) % 360) + 360) % 360));
    if (onProgress) onProgress((i + 1) / total);
    await yieldToBrowser();
  }
  const out = await doc.save({ useObjectStreams: true });
  return new Uint8Array(out);
}