import React, { useRef } from 'react';
import RotatedPage from '@/components/editor/RotatedPage';
import PageCanvas from '@/components/editor/PageCanvas';
import OverlayLayer from '@/components/editor/OverlayLayer';

export default function PDFViewer({ editor, scale }) {
  const innerRef = useRef(null);
  const page = editor.currentPage;
  if (!page) return null;

  return (
    <div
      className="flex min-h-full w-max min-w-full items-center justify-center p-5 pb-20 sm:p-10 sm:pb-24"
      onPointerDown={(e) => e.target === e.currentTarget && editor.actions.select(null)}
    >
      <RotatedPage
        page={page}
        scale={scale}
        innerRef={innerRef}
        className="rounded-[2px] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_16px_48px_-16px_rgba(0,0,0,0.28)]"
      >
        <PageCanvas key={page.id} pdfDoc={editor.pdfDocs[page.srcId]} index={page.index} scale={scale} />
        <OverlayLayer page={page} scale={scale} innerRef={innerRef} editor={editor} />
      </RotatedPage>
    </div>
  );
}