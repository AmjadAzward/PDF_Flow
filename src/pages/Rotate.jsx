import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { FileText, RotateCw, Download, RefreshCw, RefreshCcw, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import PdfThumbnailPicker from '@/components/common/PdfThumbnailPicker';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { rotatePdf } from '@/lib/pdf/rotatePdf';
import { formatBytes, sanitizeFileName, downloadBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { id: 90, label: 'All right 90°', icon: RotateCw },
  { id: 270, label: 'All left 90°', icon: RotateCcw },
  { id: 180, label: 'All 180°', icon: RefreshCcw },
];

export default function Rotate() {
  const [file, setFile] = useState(null);
  const [angle, setAngle] = useState(90);
  const [rotations, setRotations] = useState({});
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);

  const load = async ([f]) => {
    setMessage('Opening PDF…');
    try { setFile(await openPdfFile(f)); setResult(null); setRotations({}); }
    catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); }
    finally { setMessage(null); }
  };

  const rotateAllPreset = (delta) => {
    setAngle(delta);
    if (!file) return;
    setRotations((cur) => {
      const next = { ...cur };
      for (let i = 0; i < file.pageCount; i += 1) next[i] = ((next[i] || 0) + delta) % 360;
      return next;
    });
  };

  const rotateSingle = (index) => {
    setRotations((cur) => ({ ...cur, [index]: ((cur[index] || 0) + 90) % 360 }));
  };

  const hasCustom = Object.values(rotations).some((deg) => deg % 360 !== 0);

  const apply = async () => {
    setMessage('Rotating pages…');
    setProgress(0);
    try {
      let bytes;
      if (hasCustom) {
        const doc = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
        const pages = doc.getPages();
        pages.forEach((page, i) => {
          const delta = rotations[i] || 0;
          if (delta) {
            const current = page.getRotation().angle || 0;
            page.setRotation(degrees((((current + delta) % 360) + 360) % 360));
          }
          setProgress(Math.round(((i + 1) / Math.max(1, pages.length)) * 95));
        });
        bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
        setProgress(100);
      } else {
        bytes = await rotatePdf(file.bytes, angle, (p) => setProgress(Math.round(p * 100)));
      }
      setResult({ bytes });
    } catch {
      toast({ variant: 'destructive', title: 'Failed to rotate PDF.', description: 'Please try again.' });
    } finally { setMessage(null); setProgress(null); }
  };

  const reset = () => { setFile(null); setResult(null); setRotations({}); setProgress(null); };
  const baseName = file ? sanitizeFileName(file.name) : 'document';

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={RotateCw} title="Rotate PDF" description="Rotate individual pages using thumbnails, or turn every page together." />
        {!file ? (
          <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mx-auto mt-10 max-w-2xl" />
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
                <div className="grid grid-cols-3 gap-2">
                  {OPTIONS.map((o) => (
                    <button key={o.id} type="button" onClick={() => rotateAllPreset(o.id)}
                      className={cn('flex flex-col items-center gap-2 rounded-2xl border bg-card p-4 transition-all',
                        angle === o.id && !hasCustom ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/40')}>
                      <o.icon className="h-5 w-5" />
                      <span className="text-xs font-medium">{o.label}</span>
                    </button>
                  ))}
                </div>
                <PdfThumbnailPicker bytes={file.bytes} pageCount={file.pageCount} rotations={rotations} onRotatePage={rotateSingle} />
                <div className="flex gap-2">
                  {hasCustom && (
                    <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => setRotations({})}>
                      Reset rotations
                    </Button>
                  )}
                  <Button onClick={apply} className="h-11 flex-1 rounded-xl" disabled={!!message}>
                    <RotateCw className="h-4 w-4" /> Apply rotation
                  </Button>
                </div>
              </>
            )}

            {result && (
              <div className="space-y-4 rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><RotateCw className="h-5 w-5" /></span>
                  <div className="text-sm">
                    <p className="font-medium">Pages rotated</p>
                    <p className="text-xs text-muted-foreground">Your rotated PDF is ready to download.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button className="h-11 flex-1 rounded-xl" onClick={() => downloadBytes(result.bytes, `${baseName}-rotated.pdf`)}>
                    <Download className="h-4 w-4" /> Download
                  </Button>
                  <Button variant="outline" className="h-11 rounded-xl" onClick={reset}>
                    <RefreshCw className="h-4 w-4" /> Start over
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <ProcessingModal message={message} progress={progress} />
    </div>
  );
}
