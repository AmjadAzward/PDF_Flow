import React, { useRef, useState } from 'react';
import { Download, FileImage, ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import { imagesToPdf } from '@/lib/pdf/extraTools';
import { downloadBytes, formatBytes } from '@/lib/pdf/utils';

export default function ImagesToPdf() {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const add = (list) => setFiles((current) => [...current, ...Array.from(list).filter((file) => ['image/jpeg', 'image/png'].includes(file.type))]);
  const create = async () => {
    setMessage('Building PDF…'); setProgress(0);
    try { downloadBytes(await imagesToPdf(files, (p) => setProgress(Math.round(p * 100))), 'images.pdf'); }
    catch { toast({ variant: 'destructive', title: 'Couldn’t create PDF', description: 'Use valid JPG or PNG images and try again.' }); }
    finally { setMessage(null); setProgress(null); }
  };
  return (
    <div className="min-h-screen bg-background"><SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={ImagePlus} title="Images to PDF" description="Turn JPG and PNG images into one PDF in the order you select them." />
        <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-10 flex w-full flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-12 transition-colors hover:border-primary/60 hover:bg-primary/[0.03]">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><ImagePlus className="h-6 w-6" /></span>
          <span className="mt-4 font-semibold">Choose JPG or PNG images</span><span className="mt-1 text-sm text-muted-foreground">Select one or more files</span>
        </button>
        {files.length > 0 && <div className="mt-6 space-y-4">
          <div className="space-y-2 rounded-2xl border bg-card p-3">{files.map((file, index) => <div key={`${file.name}-${index}`} className="flex items-center gap-3 rounded-xl border bg-background p-3"><FileImage className="h-5 w-5 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p></div><Button variant="ghost" size="icon" onClick={() => setFiles((items) => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div>
          <Button onClick={create} className="h-11 w-full rounded-xl"><Download className="h-4 w-4" /> Create and download PDF</Button>
        </div>}
      </main><ProcessingModal message={message} progress={progress} />
    </div>
  );
}
