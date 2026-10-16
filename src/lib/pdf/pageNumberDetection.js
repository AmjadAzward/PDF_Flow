import { pdfjsLib } from './pdfjs';

const PAGE_NUMBER = /^(?:page\s*)?\d{1,5}(?:\s*(?:\/|of)\s*\d{1,5})?$/i;

function inTargetRegion(x, y, width, height, position) {
  const verticalMatch = position.startsWith('top') ? y <= height * 0.18 : y >= height * 0.82;
  if (!verticalMatch) return false;
  if (position.endsWith('left')) return x <= width * 0.34;
  if (position.endsWith('right')) return x >= width * 0.66;
  return x > width * 0.3 && x < width * 0.7;
}

export async function hasExistingPageNumber(pdfDoc, page, position) {
  if (page.elements?.some((element) => element.isPageNumber && element.pageNumberPosition === position)) return true;
  if (!pdfDoc || page.index == null) return false;

  try {
    const pdfPage = await pdfDoc.getPage(page.index + 1);
    const viewport = pdfPage.getViewport({ scale: 1 });
    const content = await pdfPage.getTextContent();
    return content.items.some((item) => {
      const label = String(item.str || '').trim();
      if (!PAGE_NUMBER.test(label)) return false;
      const transform = pdfjsLib.Util.transform(viewport.transform, item.transform);
      const x = transform[4] + Math.max(0, item.width || 0) / 2;
      const y = transform[5];
      return inTargetRegion(x, y, viewport.width, viewport.height, position);
    });
  } catch {
    return false;
  }
}
