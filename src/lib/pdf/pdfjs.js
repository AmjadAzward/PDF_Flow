import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Serve the worker from the deployed application instead of a third-party CDN.
// This keeps PDF loading available on devices and networks that block unpkg.com,
// while Vite gives the worker a cache-safe production asset URL.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// pdf.js transfers the buffer it receives, so always pass a fresh copy.
export async function loadPdfJs(bytes) {
  const task = pdfjsLib.getDocument({ data: bytes.slice(0) });
  return task.promise;
}

export function isPasswordError(err) {
  return err?.name === 'PasswordException';
}

export { pdfjsLib };
