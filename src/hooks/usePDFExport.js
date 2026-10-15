import { useRef, useState } from 'react';
import { toast } from '@/components/ui/use-toast';
import { buildPdf } from '@/lib/pdf/exportPdf';
import { downloadBytes, sanitizeFileName } from '@/lib/pdf/utils';

export default function usePDFExport(sources, name) {
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const controllerRef = useRef(null);
  const base = sanitizeFileName(name);

  const build = async (pages, label) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setMessage(label); setProgress(0);
    try {
      return await buildPdf(sources, pages, { signal: controller.signal, onProgress: setProgress });
    } catch (error) {
      if (error?.name !== 'AbortError') toast({ variant: 'destructive', title: 'Failed to generate PDF.', description: 'Something went wrong while building your file. Please try again.' });
      return null;
    } finally {
      controllerRef.current = null; setMessage(null); setProgress(null);
    }
  };

  return {
    message, progress, cancel: () => controllerRef.current?.abort(),
    download: async (pages) => { const bytes = await build(pages, 'Generating edited PDF…'); if (bytes) downloadBytes(bytes, `${base}-edited.pdf`); },
    extract: async (page, number) => { const bytes = await build([page], 'Extracting page…'); if (bytes) downloadBytes(bytes, `${base}-page-${number}.pdf`); },
    preview: async (pages) => { const bytes = await build(pages, 'Preparing preview…'); return bytes ? URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })) : null; },
  };
}
