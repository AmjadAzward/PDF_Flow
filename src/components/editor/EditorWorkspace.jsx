import React, { useEffect, useRef, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from '@/components/ui/use-toast';
import usePDFEditor from '@/hooks/usePDFEditor';
import usePDFExport from '@/hooks/usePDFExport';
import usePDFUpload from '@/hooks/usePDFUpload';
import useZoom from '@/hooks/useZoom';
import useElementSize from '@/hooks/useElementSize';
import useKeyboardShortcuts from '@/hooks/useKeyboardShortcuts';
import { friendlyError } from '@/lib/pdf/openPdfFile';
import TopBar from './TopBar';
import PageSidebar from './PageSidebar';
import PDFViewer from './PDFViewer';
import PageNavigator from './PageNavigator';
import EditorToolbar from './EditorToolbar';
import PropertiesPanel from './properties/PropertiesPanel';
import SignatureTool from './SignatureTool';
import WatermarkTool from './WatermarkTool';
import PageNumbersTool from './PageNumbersTool';
import PreviewDialog from './PreviewDialog';
import ShortcutsDialog from './ShortcutsDialog';
import FloatingAlignBar, { getPageAlignmentPatch } from './FloatingAlignBar';
import { createWatermark, createPageNumber } from '@/lib/pdf/elements';
import { hasExistingPageNumber } from '@/lib/pdf/pageNumberDetection';
import EditorStatus from './EditorStatus';
import ProcessingModal from '@/components/common/ProcessingModal';
import LargeFileDialog from '@/components/common/LargeFileDialog';

export default function EditorWorkspace({ docId }) {
  const editor = usePDFEditor(docId);
  const [viewerNode, setViewerNode] = useState(null);
  const zoom = useZoom(useElementSize(viewerNode), editor.currentPage);
  const exporter = usePDFExport(editor.sources, editor.name);
  const uploader = usePDFUpload();
  const [busy, setBusy] = useState(null);
  const [sigOpen, setSigOpen] = useState(() => new URLSearchParams(window.location.search).get('tool') === 'signature');
  const [wmOpen, setWmOpen] = useState(false);
  const [pnOpen, setPnOpen] = useState(false);
  const [previewBytes, setPreviewBytes] = useState(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [drawer, setDrawer] = useState(null);
  const uploadRef = useRef(null);
  const addPdfRef = useRef(null);
  const { actions, pages, currentIndex, selectedElementId } = editor;

  useEffect(() => {
    if (editor.status === 'ready' && new URLSearchParams(window.location.search).get('tool') === 'redact') editor.setTool('redact');
  }, [editor.status, editor.setTool]);

  const download = () => exporter.download(pages);
  const preview = async () => { const bytes = await exporter.preview(pages); if (bytes) setPreviewBytes(bytes); };
  const addPdf = async (files) => {
    setBusy('Adding PDF…');
    try { await actions.addPdfFiles(files); } catch (e) {
      toast({ variant: 'destructive', title: 'Couldn’t add PDF', description: friendlyError(e) });
    } finally { setBusy(null); }
  };

  useKeyboardShortcuts({
    undo: editor.history.undo,
    redo: editor.history.redo,
    download: () => editor.status === 'ready' && download(),
    zoomIn: zoom.zoomIn,
    zoomOut: zoom.zoomOut,
    deleteSelected: () => selectedElementId && actions.remove(selectedElementId),
    duplicate: () => selectedElementId && actions.duplicate(selectedElementId),
    escape: () => { actions.select(null); editor.setTool('select'); },
    prevPage: () => pages[currentIndex - 1] && actions.selectPage(pages[currentIndex - 1].id),
    nextPage: () => pages[currentIndex + 1] && actions.selectPage(pages[currentIndex + 1].id),
    shortcuts: () => setShortcutsOpen(true),
    tool: editor.setTool,
  });

  if (editor.status !== 'ready') return <EditorStatus status={editor.status} message={editor.errorMessage} />;

  const sidebar = (
    <PageSidebar editor={editor} onAddPdf={() => addPdfRef.current?.click()} onExtract={exporter.extract} onNavigate={() => setDrawer(null)} />
  );

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      <TopBar
        name={editor.name}
        draftStatus={editor.draftStatus}
        history={editor.history}
        zoom={zoom}
        onUploadNew={() => uploadRef.current?.click()}
        onPreview={preview}
        onDownload={download}
        onOpenPages={() => setDrawer('pages')}
        onOpenProps={() => setDrawer('props')}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[168px] shrink-0 border-r bg-card md:flex" aria-label="Pages">{sidebar}</aside>
        <div className="relative min-w-0 flex-1">
          <main ref={setViewerNode} className="scrollbar-thin absolute inset-0 overflow-auto bg-canvas">
            <PDFViewer editor={editor} scale={zoom.scale} />
          </main>
          {editor.selectedElement && (
            <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
              <FloatingAlignBar
                el={editor.selectedElement}
                page={editor.currentPage}
                onAlign={(mode) => {
                  const patch = getPageAlignmentPatch(editor.selectedElement, editor.currentPage, mode);
                  if (patch) actions.update(editor.selectedElement.id, patch);
                }}
                onTextAlign={(align) => actions.update(editor.selectedElement.id, { align })}
                onDuplicate={() => actions.duplicate(editor.selectedElement.id)}
                onDelete={() => actions.remove(editor.selectedElement.id)}
              />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
            <PageNavigator editor={editor} />
          </div>
        </div>
        <aside className="hidden shrink-0 border-l bg-card md:block">
          <EditorToolbar
            editor={editor}
            onOpenSignature={() => setSigOpen(true)}
            onOpenWatermark={() => setWmOpen(true)}
            onOpenPageNumbers={() => setPnOpen(true)}
          />
        </aside>
        <aside className="hidden w-72 shrink-0 border-l bg-card lg:block" aria-label="Properties">
          <PropertiesPanel editor={editor} />
        </aside>
      </div>
      <div className="shrink-0 border-t bg-card md:hidden">
        <EditorToolbar
          editor={editor}
          orientation="horizontal"
          onOpenSignature={() => setSigOpen(true)}
          onOpenWatermark={() => setWmOpen(true)}
          onOpenPageNumbers={() => setPnOpen(true)}
        />
      </div>

      <Sheet open={drawer === 'pages'} onOpenChange={(o) => !o && setDrawer(null)}>
        <SheetContent side="left" className="w-[220px] p-0">
          <SheetHeader className="sr-only"><SheetTitle>Pages</SheetTitle></SheetHeader>
          {sidebar}
        </SheetContent>
      </Sheet>
      <Sheet open={drawer === 'props'} onOpenChange={(o) => !o && setDrawer(null)}>
        <SheetContent side="right" className="w-[300px] p-0">
          <SheetHeader className="sr-only"><SheetTitle>Properties</SheetTitle></SheetHeader>
          <PropertiesPanel editor={editor} />
        </SheetContent>
      </Sheet>

      <SignatureTool
        open={sigOpen}
        onOpenChange={setSigOpen}
        onSave={(src, w, h) => { actions.addImage('signature', src, w, h); setSigOpen(false); }}
      />
      <WatermarkTool
        open={wmOpen}
        onOpenChange={setWmOpen}
        onSave={(s) => { actions.applyToAllPages((p) => createWatermark(p, s)); setWmOpen(false); }}
      />
      <PageNumbersTool
        open={pnOpen}
        onOpenChange={setPnOpen}
        onSave={async (s) => {
          const existing = new Set();
          await Promise.all(pages.map(async (page, index) => {
            if (s.skipFirst && index === 0) return;
            if (await hasExistingPageNumber(editor.pdfDocs[page.srcId], page, s.position)) existing.add(page.id);
          }));
          actions.applyToAllPages((page, index) => {
            if ((s.skipFirst && index === 0) || existing.has(page.id)) return null;
            const numberIndex = index - (s.skipFirst ? 1 : 0);
            return createPageNumber(page, s.start + numberIndex, s);
          });
          setPnOpen(false);
          if (existing.size) toast({ title: 'Existing page numbers kept', description: `${existing.size} ${existing.size === 1 ? 'page was' : 'pages were'} skipped to prevent duplicate numbers.` });
        }}
      />
      <PreviewDialog bytes={previewBytes} onClose={() => setPreviewBytes(null)} onDownload={download} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <ProcessingModal message={exporter.message || busy || (uploader.busy ? 'Opening PDF…' : null)} progress={exporter.progress ?? uploader.progress} onCancel={exporter.message ? exporter.cancel : uploader.busy ? uploader.cancel : undefined} />
      <LargeFileDialog file={uploader.warning} onCancel={uploader.dismissLargeFile} onContinue={uploader.continueLargeFile} />

      <input ref={uploadRef} type="file" accept=".pdf,application/pdf" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) uploader.upload(f); }} />
      <input ref={addPdfRef} type="file" accept=".pdf,application/pdf" multiple className="hidden"
        onChange={(e) => { const fs = Array.from(e.target.files || []); e.target.value = ''; if (fs.length) addPdf(fs); }} />
    </div>
  );
}
