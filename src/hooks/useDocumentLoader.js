import { useCallback, useEffect, useState } from 'react';
import { getDocument } from '@/lib/pdf/documentStore';
import { loadSources } from '@/lib/pdf/loadSources';
import { openPdfFile } from '@/lib/pdf/openPdfFile';
import { isPasswordError } from '@/lib/pdf/pdfjs';

export default function useDocumentLoader(docId) {
  const [state, setState] = useState({
    status: 'loading', message: '', name: '', sources: [], pdfDocs: {}, initialPages: null,
  });

  useEffect(() => {
    let cancelled = false;
    let docs = {};
    getDocument(docId).then((doc) => {
      if (!doc) throw new Error('DRAFT_NOT_FOUND');
      return loadSources(doc.sources).then((loaded) => ({ doc, ...loaded }));
    })
      .then(({ doc, pdfDocs, pages }) => {
        docs = pdfDocs;
        if (!cancelled) {
          setState({ status: 'ready', message: '', name: doc.name, sources: doc.sources, pdfDocs, initialPages: doc.pages || pages, recovered: Boolean(doc.pages) });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.message === 'DRAFT_NOT_FOUND') { setState((s) => ({ ...s, status: 'missing' })); return; }
        console.error('[document] failed to load sources:', err);
        setState((s) => ({
          ...s,
          status: 'error',
          message: isPasswordError(err) ? 'Password required.' : 'Unable to open PDF. This PDF appears to be corrupted.',
        }));
      });
    return () => {
      cancelled = true;
      Object.values(docs).forEach((d) => d.loadingTask.destroy());
    };
  }, [docId]);

  const addFiles = useCallback(async (files) => {
    const opened = [];
    for (const f of files) opened.push(await openPdfFile(f));
    const { pdfDocs, pages } = await loadSources(opened);
    setState((s) => ({ ...s, sources: [...s.sources, ...opened], pdfDocs: { ...s.pdfDocs, ...pdfDocs } }));
    return pages;
  }, []);

  return { ...state, addFiles };
}
