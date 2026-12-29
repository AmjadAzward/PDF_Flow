import React, { useState } from 'react';
import { Download, FileImage, ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { imagesToPdf } from '@/lib/pdf/extraTools';
import { downloadBytes, formatBytes } from '@/lib/pdf/utils';

export default function ImagesToPdf({ scanMode = false }) {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const isSupportedImage = (file) => ['image/jpeg', 'image/png'].includes(file.type) || (!file.type && /\.(jpe?g|png)$/i.test(file.name));
  const add = (list) => setFiles((current) => [...current, ...Array.from(list).filter(isSupportedImage)]);
  const create = async () => {
    setMessage('Building PDF…'); setProgress(0);
    try { downloadBytes(await imagesToPdf(files, (p) => setProgress(Math.round(p * 100))), 'images.pdf'); }
    catch { toast({ variant: 'destructive', title: 'Couldn’t create PDF', description: 'Use valid JPG or PNG images and try again.' }); }
    finally { setMessage(null); setProgress(null); }
  };
  return (
    <div className="min-h-screen bg-background"><SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={ImagePlus} title={scanMode ? 'Scan to PDF' : 'Images to PDF'} description={scanMode ? 'Capture document pages with your camera and combine them into one PDF.' : 'Turn JPG and PNG images into one PDF in the order you select them.'} />
        <PDFUploader
          multiple
          title={files.length ? 'Add more images' : 'Drop images here'}
          subtitle="or click to choose JPG or PNG files"
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          hint="JPG and PNG only"
          icon={ImagePlus}
          capture={scanMode ? 'environment' : undefined}
          onFiles={add}
          className="mt-10"
        />
        {files.length > 0 && <div className="mt-6 space-y-4">
          <div className="space-y-2 rounded-2xl border bg-card p-3">{files.map((file, index) => <div key={`${file.name}-${index}`} className="flex items-center gap-3 rounded-xl border bg-background p-3"><FileImage className="h-5 w-5 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p></div><Button variant="ghost" size="icon" onClick={() => setFiles((items) => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div>
          <Button onClick={create} className="h-11 w-full rounded-xl"><Download className="h-4 w-4" /> Create and download PDF</Button>
        </div>}
      </main><ProcessingModal message={message} progress={progress} />
    </div>
  );
}
