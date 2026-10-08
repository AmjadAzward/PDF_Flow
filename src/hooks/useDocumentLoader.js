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
    const doc = getDocument(docId);
    if (!doc) {
      setState((s) => ({ ...s, status: 'missing' }));
      return undefined;
    }
    let cancelled = false;
    let docs = {};
    loadSources(doc.sources)
      .then(({ pdfDocs, pages }) => {
        docs = pdfDocs;
        if (!cancelled) {
          setState({ status: 'ready', message: '', name: doc.name, sources: doc.sources, pdfDocs, initialPages: pages });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('[document] failed to load sources:', err);
        setState((s) => ({
          ...s,
          status: 'error',
          message: isPasswordError(err) ? 'Password required.' : 'Unable to open PDF. This PDF appears to be corrupted.',
        }));
      });
    return () => {
      cancelled = true;
      Object.values(docs).forEach((d) => d.destroy());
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