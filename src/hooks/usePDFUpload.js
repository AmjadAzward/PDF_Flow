import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { createDocument } from '@/lib/pdf/documentStore';

export default function usePDFUpload() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);

  const upload = useCallback(async (file, { query = '' } = {}) => {
    if (!file) return;
    setProgress(0);
    try {
      const src = await openPdfFile(file, setProgress);
      const id = createDocument(file.name, [src]);
      navigate(`/editor/${id}${query}`);
    } catch (e) {
      toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) });
    } finally {
      setProgress(null);
    }
  }, [navigate]);

  return { upload, progress, busy: progress !== null };
}