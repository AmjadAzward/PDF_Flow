import { MAX_UPLOAD_BYTES, MAX_UPLOAD_SIZE_MB } from './config';

export class PdfFileError extends Error {}

export function validatePdfFile(file) {
  if (!file) throw new PdfFileError('No file selected.');
  const isPdfName = /\.pdf$/i.test(file.name);
  const isPdfType = !file.type || file.type === 'application/pdf';
  if (!isPdfName || !isPdfType) throw new PdfFileError('Unsupported file. Please choose a .pdf file.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new PdfFileError(`File exceeds maximum allowed size of ${MAX_UPLOAD_SIZE_MB} MB.`);
  }
}

// Reads a file locally with progress, then checks the PDF signature.
export function readPdfFile(file, onProgress, signal) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const abort = () => reader.abort();
    signal?.addEventListener('abort', abort, { once: true });
    reader.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    reader.onerror = () => reject(new PdfFileError('Unable to open PDF.'));
    reader.onabort = () => reject(new DOMException('Operation cancelled', 'AbortError'));
    reader.onload = () => {
      signal?.removeEventListener('abort', abort);
      const bytes = new Uint8Array(reader.result);
      // The PDF spec requires the %PDF- signature within the first 1024 bytes,
      // but real-world files sometimes carry leading data (MIME wrappers, BOMs,
      // etc.); scan a wider window so those still open.
      const header = String.fromCharCode(...bytes.slice(0, 4096)).indexOf('%PDF-');
      if (header === -1) return reject(new PdfFileError('This PDF appears to be corrupted.'));
      onProgress?.(100);
      resolve(bytes);
    };
    reader.readAsArrayBuffer(file);
  });
}
