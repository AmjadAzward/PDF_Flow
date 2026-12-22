import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { loadSources } from '@/lib/pdf/loadSources';
import PageCanvas from '@/components/editor/PageCanvas';
import useElementSize from '@/hooks/useElementSize';

const MAX_PAGE_WIDTH = 860;

// Only pages near the visible area hold a canvas, so long PDFs stay light.
function PreviewPage({ page, number, total, pdfDoc, scale, root }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { root, rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [root]);

  return (
    <div ref={ref} role="img" aria-label={`Page ${number} of ${total}`} className="relative mx-auto bg-paper shadow-md" style={{ width: page.w * scale, height: page.h * scale }}>
      {near && <PageCanvas pdfDoc={pdfDoc} index={page.index} scale={scale} />}
    </div>
  );
}

// Draws the finished PDF with PDF.js. An embedded browser viewer would be
// blocked by the site's Content-Security-Policy and is missing on most phones.
export default function PreviewPages({ bytes }) {
  const [node, setNode] = useState(null);
  const { width } = useElementSize(node);
  const [state, setState] = useState({ status: 'loading', pages: [], pdfDoc: null });

  useEffect(() => {
    let cancelled = false;
    let pdfDoc;
    loadSources([{ id: 'preview', bytes }])
      .then(({ pdfDocs, pages }) => {
        pdfDoc = pdfDocs.preview;
        if (cancelled) pdfDoc.loadingTask.destroy();
        else setState({ status: 'ready', pages, pdfDoc });
      })
      .catch((error) => {
        console.error('[PreviewPages] failed to open preview:', error);
        if (!cancelled) setState({ status: 'error', pages: [], pdfDoc: null });
      });
    return () => { cancelled = true; pdfDoc?.loadingTask.destroy(); };
  }, [bytes]);

  const available = Math.min(MAX_PAGE_WIDTH, width);

  return (
    <div ref={setNode} tabIndex={0} role="region" aria-label="PDF preview" className="scrollbar-thin min-h-0 flex-1 space-y-4 overflow-auto rounded-xl border bg-canvas p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {state.status === 'loading' && <p role="status" className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading preview…</p>}
      {state.status === 'error' && <p role="alert" className="flex h-full items-center justify-center text-sm text-muted-foreground">The preview could not be shown. You can still download the PDF.</p>}
      {available > 0 && state.pages.map((page, index) => (
        <PreviewPage key={page.id} page={page} number={index + 1} total={state.pages.length} pdfDoc={state.pdfDoc} scale={available / page.w} root={node} />
      ))}
    </div>
  );
}
