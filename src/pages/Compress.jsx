import React, { useRef, useState } from 'react';
import { FileText, Minimize2, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { compressPdf } from '@/lib/pdf/compressPdf';
import { formatBytes, sanitizeFileName, downloadBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const LEVELS = [
  { id: 'recommended', title: 'Recommended', desc: 'Balanced size & readability', tag: 'JPEG · 144 DPI' },
  { id: 'light', title: 'Light', desc: 'Lossless re-pack, keeps text', tag: 'Object streams' },
  { id: 'strong', title: 'Strong', desc: 'Smallest file, lower quality', tag: 'JPEG · 96 DPI' },
];

export default function Compress() {
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState('recommended');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const controllerRef = useRef(null);

  const load = async ([f]) => {
    setMessage('Opening PDF…');
    try {
      setFile(await openPdfFile(f));
      setResult(null);
    } catch (e) {
      toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) });
    } finally {
      setMessage(null);
    }
  };

  const compress = async () => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setMessage('Compressing PDF…');
    setProgress(0);
    try {
      const res = await compressPdf(file.bytes, level, setProgress, controller.signal);
      setResult(res);
    } catch (error) {
      if (error?.name !== 'AbortError') toast({ variant: 'destructive', title: 'Failed to compress PDF.', description: 'Please try again.' });
    } finally {
      controllerRef.current = null;
      setMessage(null);
      setProgress(null);
    }
  };

  const reset = () => { setFile(null); setResult(null); setProgress(null); };
  const baseName = file ? sanitizeFileName(file.name) : 'document';
  const methodLabel = result && (result.method === 'light' ? 'Lossless re-pack' : 'Rasterized');

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Minimize2} title="Compress PDF" description="Shrink your PDF file size in your browser. Nothing is uploaded — all processing happens on your device." />
        {!file ? (
          <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mt-10" />
        ) : (
          <div className="mt-10 space-y-6">
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{file.pageCount} pages · {formatBytes(file.size)}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>Change</Button>
            </div>

            {!result && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  {LEVELS.map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => setLevel(lv.id)}
                      className={cn(
                        'flex flex-col rounded-2xl border p-4 text-left transition-all duration-200',
                        level === lv.id ? 'border-primary ring-1 ring-primary bg-primary/5' : 'hover:border-primary/40'
                      )}
                    >
                      <span className="text-sm font-semibold">{lv.title}</span>
                      <span className="mt-0.5 text-xs text-muted-foreground">{lv.desc}</span>
                      <span className="mt-3 inline-flex w-fit rounded-full bg-muted px-1.5 text-[10px] font-medium uppercase text-muted-foreground">{lv.tag}</span>
                    </button>
                  ))}
                </div>
                <Button onClick={compress} className="h-11 w-full rounded-xl" disabled={!!message}>
                  <Minimize2 className="h-4 w-4" /> Compress PDF
                </Button>
              </>
            )}

            {result && (
              <div className="space-y-5 rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Original</p>
                    <p className="text-lg font-semibold">{formatBytes(result.originalSize)}</p>
                  </div>
                  <Minimize2 className="h-5 w-5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Compressed</p>
                    <p className="text-lg font-semibold text-primary">{formatBytes(result.finalSize)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
                  <span className="text-sm font-medium">
                    {result.ratio > 0
                      ? `Saved ${formatBytes(result.saved)} (${Math.round(result.ratio * 100)}% smaller)`
                      : 'Already optimized — no further reduction'}
                  </span>
                  <span className="text-xs text-muted-foreground">{methodLabel}</span>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button className="h-11 flex-1 rounded-xl" onClick={() => downloadBytes(result.bytes, `${baseName}-compressed.pdf`)}>
                    <Download className="h-4 w-4" /> Download
                  </Button>
                  <Button variant="outline" className="h-11 rounded-xl" onClick={reset}>
                    <RefreshCw className="h-4 w-4" /> Compress another
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <ProcessingModal message={message} progress={progress} onCancel={message === 'Compressing PDF…' ? () => controllerRef.current?.abort() : undefined} />
    </div>
  );
}
