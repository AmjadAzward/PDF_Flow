import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { createDocument } from '@/lib/pdf/documentStore';
import { LARGE_FILE_WARNING_BYTES } from '@/lib/pdf/config';

export default function usePDFUpload() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [warning, setWarning] = useState(null);
  const [controller, setController] = useState(null);

  const process = useCallback(async (file, { query = '' } = {}) => {
    const abortController = new AbortController();
    setController(abortController);
    setProgress(0);
    try {
      const src = await openPdfFile(file, setProgress, abortController.signal);
      const id = await createDocument(file.name, [src]);
      navigate(`/editor/${id}${query}`);
    } catch (error) {
      if (error?.name !== 'AbortError') toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(error) });
    } finally {
      setProgress(null);
      setController(null);
    }
  }, [navigate]);

  const upload = useCallback((file, options = {}) => {
    if (!file) return;
    if (file.size >= LARGE_FILE_WARNING_BYTES) { setWarning({ file, options }); return; }
    void process(file, options);
  }, [process]);

  return {
    upload, progress, busy: progress !== null, warning: warning?.file || null,
    continueLargeFile: () => { const pending = warning; setWarning(null); if (pending) void process(pending.file, pending.options); },
    dismissLargeFile: () => setWarning(null), cancel: () => controller?.abort(),
  };
}
