import React, { useState } from 'react';
import { FileText, RotateCw, Download, RefreshCw, RefreshCcw, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PrivacyNote from '@/components/common/PrivacyNote';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { rotatePdf } from '@/lib/pdf/rotatePdf';
import { formatBytes, sanitizeFileName, downloadBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { id: 90, label: 'Right 90°', icon: RotateCw },
  { id: 270, label: 'Left 90°', icon: RotateCcw },
  { id: 180, label: '180°', icon: RefreshCcw },
];

export default function Rotate() {
  const [file, setFile] = useState(null);
  const [angle, setAngle] = useState(90);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);

  const load = async ([f]) => {
    setMessage('Opening PDF…');
    try { setFile(await openPdfFile(f)); setResult(null); }
    catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); }
    finally { setMessage(null); }
  };

  const apply = async () => {
    setMessage('Rotating pages…');
    setProgress(0);
    try {
      const bytes = await rotatePdf(file.bytes, angle, (p) => setProgress(Math.round(p * 100)));
      setResult({ bytes });
    } catch {
      toast({ variant: 'destructive', title: 'Failed to rotate PDF.', description: 'Please try again.' });
    } finally { setMessage(null); setProgress(null); }
  };

  const reset = () => { setFile(null); setResult(null); setProgress(null); };
  const baseName = file ? sanitizeFileName(file.name) : 'document';

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={RotateCw} title="Rotate PDF" description="Rotate every page of your document clockwise, counterclockwise, or upside down. Processed locally — your file never leaves your device." />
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
                <div className="grid grid-cols-3 gap-2">
                  {OPTIONS.map((o) => (
                    <button key={o.id} type="button" onClick={() => setAngle(o.id)}
                      className={cn('flex flex-col items-center gap-2 rounded-2xl border bg-card p-5 transition-all',
                        angle === o.id ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/40')}>
                      <o.icon className="h-6 w-6" />
                      <span className="text-xs font-medium">{o.label}</span>
                    </button>
                  ))}
                </div>
                <Button onClick={apply} className="h-11 w-full rounded-xl" disabled={!!message}>
                  <RotateCw className="h-4 w-4" /> Rotate pages
                </Button>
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
        <PrivacyNote className="mx-auto mt-12 max-w-md justify-center text-center" />
      </main>
      <ProcessingModal message={message} progress={progress} />
    </div>
  );
}