import * as pdfjsLib from 'pdfjs-dist';

// Load the worker from a CDN matching the installed pdf.js version. The worker
// still runs entirely in the browser (PDF data never leaves the device); only
// the worker JS code is fetched. Bundled/inline blob workers were blocked
// inside the sandboxed preview iframe, which made every PDF fail to open.
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://unpkg.com/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

// pdf.js transfers the buffer it receives, so always pass a fresh copy.
export async function loadPdfJs(bytes) {
  const task = pdfjsLib.getDocument({ data: bytes.slice(0) });
  return task.promise;
}

export function isPasswordError(err) {
  return err?.name === 'PasswordException';
}

export { pdfjsLib };