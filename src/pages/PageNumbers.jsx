import React, { useState } from 'react';
import { FileText, Hash, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PrivacyNote from '@/components/common/PrivacyNote';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { addPageNumbers } from '@/lib/pdf/pageNumbersPdf';
import { formatBytes, sanitizeFileName, downloadBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const POSITIONS = [
  { id: 'bottom-center', label: 'Bottom center' },
  { id: 'bottom-right', label: 'Bottom right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'top-center', label: 'Top center' },
  { id: 'top-right', label: 'Top right' },
  { id: 'top-left', label: 'Top left' },
];

const FORMATS = [
  { id: 'plain', label: '1' },
  { id: 'page', label: 'Page 1' },
  { id: 'pageOf', label: 'Page 1 of N' },
  { id: 'of', label: '1 of N' },
];

export default function PageNumbers() {
  const [file, setFile] = useState(null);
  const [position, setPosition] = useState('bottom-center');
  const [format, setFormat] = useState('pageOf');
  const [start, setStart] = useState(1);
  const [fontSize, setFontSize] = useState(12);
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
    setMessage('Adding page numbers…');
    setProgress(0);
    try {
      const bytes = await addPageNumbers(file.bytes, { position, format, start, fontSize }, (p) => setProgress(Math.round(p * 100)));
      setResult({ bytes });
    } catch {
      toast({ variant: 'destructive', title: 'Failed to add page numbers.', description: 'Please try again.' });
    } finally { setMessage(null); setProgress(null); }
  };

  const reset = () => { setFile(null); setResult(null); setProgress(null); };
  const baseName = file ? sanitizeFileName(file.name) : 'document';

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Hash} title="Page Numbers" description="Add a page number to every page of your PDF. Choose the position, format and starting number." />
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
                <div className="space-y-1.5">
                  <Label>Position</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {POSITIONS.map((p) => (
                      <button key={p.id} type="button" onClick={() => setPosition(p.id)}
                        className={cn('rounded-xl border px-2 py-2 text-xs font-medium transition-all',
                          position === p.id ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/40')}>
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Format</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FORMATS.map((f) => (
                      <button key={f.id} type="button" onClick={() => setFormat(f.id)}
                        className={cn('rounded-xl border px-2 py-2 text-xs font-medium transition-all',
                          format === f.id ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/40')}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 rounded-2xl border bg-card p-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pn-start">Start at</Label>
                    <Input id="pn-start" type="number" min={1} value={start} onChange={(e) => setStart(Math.max(1, Number(e.target.value) || 1))} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label>Font size</Label>
                      <span className="text-xs tabular-nums text-muted-foreground">{fontSize}px</span>
                    </div>
                    <Slider value={[fontSize]} min={8} max={24} step={1} onValueChange={([v]) => setFontSize(v)} />
                  </div>
                </div>

                <Button onClick={apply} className="h-11 w-full rounded-xl" disabled={!!message}>
                  <Hash className="h-4 w-4" /> Add page numbers
                </Button>
              </>
            )}

            {result && (
              <div className="space-y-4 rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Hash className="h-5 w-5" /></span>
                  <div className="text-sm">
                    <p className="font-medium">Page numbers added</p>
                    <p className="text-xs text-muted-foreground">Your numbered PDF is ready to download.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button className="h-11 flex-1 rounded-xl" onClick={() => downloadBytes(result.bytes, `${baseName}-numbered.pdf`)}>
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