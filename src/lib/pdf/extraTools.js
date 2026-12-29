import { PDFDocument } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import { loadPdfJs } from '@/lib/pdf/pdfjs';

export async function imagesToPdf(files, onProgress) {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const bytes = new Uint8Array(await file.arrayBuffer());
    const isPng = file.type === 'image/png' || (!file.type && /\.png$/i.test(file.name));
    const image = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const { width, height } = image.scale(1);
    const page = pdf.addPage([width, height]);
    page.drawImage(image, { x: 0, y: 0, width, height });
    onProgress?.((index + 1) / files.length);
  }
  return pdf.save();
}

export async function selectPdfPages(bytes, indexes) {
  const source = await PDFDocument.load(bytes);
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, indexes);
  pages.forEach((page) => output.addPage(page));
  return output.save();
}

export async function reorderPdfPages(bytes, indexes) {
  return selectPdfPages(bytes, indexes);
}

export async function protectPdf(bytes, password, onProgress) {
  const source = await loadPdfJs(bytes);
  try {
    if (!source.numPages) throw new Error('This PDF has no pages.');
    let output;

    for (let pageIndex = 1; pageIndex <= source.numPages; pageIndex += 1) {
      const page = await source.getPage(pageIndex);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { alpha: false });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      try {
        await page.render({ canvasContext: context, viewport }).promise;

        const orientation = viewport.width > viewport.height ? 'landscape' : 'portrait';
        if (!output) {
          output = new jsPDF({
            orientation,
            unit: 'pt',
            format: [viewport.width, viewport.height],
            compress: true,
            encryption: { userPassword: password, ownerPassword: password },
          });
        } else {
          output.addPage([viewport.width, viewport.height], orientation);
        }
        output.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, viewport.width, viewport.height, undefined, 'FAST');
      } finally {
        canvas.width = 0;
        page.cleanup();
      }
      onProgress?.(pageIndex / source.numPages);
    }

    return new Uint8Array(output.output('arraybuffer'));
  } finally {
    await source.loadingTask.destroy();
  }
}
