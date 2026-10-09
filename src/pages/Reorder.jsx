import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Download, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import LoadedPdfCard from '@/components/common/LoadedPdfCard';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { reorderPdfPages } from '@/lib/pdf/extraTools';
import { downloadBytes, sanitizeFileName } from '@/lib/pdf/utils';

export default function Reorder() {
  const [file, setFile] = useState(null);
  const [order, setOrder] = useState([]);
  const [message, setMessage] = useState(null);

  const load = async ([picked]) => {
    setMessage('Opening PDF…');
    try { const opened = await openPdfFile(picked); setFile(opened); setOrder(Array.from({ length: opened.pageCount }, (_, i) => i)); }
    catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); }
    finally { setMessage(null); }
  };

  const move = (from, offset) => setOrder((current) => {
    const to = from + offset;
    if (to < 0 || to >= current.length) return current;
    const next = [...current];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });

  const download = async () => {
    setMessage('Reordering pages…');
    try { downloadBytes(await reorderPdfPages(file.bytes, order), `${sanitizeFileName(file.name)}-reordered.pdf`); }
    catch { toast({ variant: 'destructive', title: 'Couldn’t reorder PDF', description: 'Please try again.' }); }
    finally { setMessage(null); }
  };

  return (
    <div className="min-h-screen bg-background"><SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={GripVertical} title="Reorder Pages" description="Move pages into the exact order you need, then download a new PDF." />
        {!file ? <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mt-10" /> : (
          <div className="mt-10 space-y-5">
            <LoadedPdfCard file={file} onChange={() => setFile(null)} />
            <div className="max-h-[28rem] space-y-2 overflow-y-auto rounded-2xl border bg-card p-3">
              {order.map((page, index) => (
                <div key={page} className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5">
                  <GripVertical className="h-4 w-4 text-muted-foreground" /><span className="flex-1 text-sm font-medium">Page {page + 1}</span>
                  <Button variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move page ${page + 1} up`}><ArrowUp className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" disabled={index === order.length - 1} onClick={() => move(index, 1)} aria-label={`Move page ${page + 1} down`}><ArrowDown className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
            <Button onClick={download} className="h-11 w-full rounded-xl"><Download className="h-4 w-4" /> Download reordered PDF</Button>
          </div>
        )}
      </main><ProcessingModal message={message} />
    </div>
  );
}
