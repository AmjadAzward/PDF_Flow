import { validatePdfFile, readPdfFile, PdfFileError } from './fileValidation';
import { loadPdfJs, isPasswordError } from './pdfjs';
import { uid } from './utils';

// Validates, reads and counts pages with PDF.js — the same engine that renders
// the document in the editor — so any PDF that can be displayed can also be
// opened. pdf-lib is only needed later, at export time.
export async function openPdfFile(file, onProgress, signal) {
  validatePdfFile(file);
  const bytes = await readPdfFile(file, (value) => onProgress?.(Math.round(value * 0.8)), signal);
  if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
  let pdf;
  let pageCount;
  try {
    pdf = await loadPdfJs(bytes);
    pageCount = pdf.numPages;
    onProgress?.(100);
  } catch (e) {
    console.error('[openPdfFile] pdf.js failed to open:', e);
    if (isPasswordError(e)) {
      throw new PdfFileError('Password required. Password-protected PDFs can’t be opened yet.');
    }
    const reason = e?.message || e?.name || String(e);
    throw new PdfFileError(`Couldn't read this PDF (${reason}).`);
  } finally {
    pdf?.loadingTask.destroy();
  }
  if (!pageCount) throw new PdfFileError('This PDF has no pages.');
  if (signal?.aborted) throw new DOMException('Operation cancelled', 'AbortError');
  return { id: uid(), name: file.name, size: file.size, bytes, pageCount };
}

export const friendlyError = (e) => (e instanceof PdfFileError ? e.message : 'Unable to open PDF.');
