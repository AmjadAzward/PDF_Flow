import React, { useState } from 'react';
import { Download, FileMinus2, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import LoadedPdfCard from '@/components/common/LoadedPdfCard';
import PdfThumbnailPicker, { formatIndexRanges } from '@/components/common/PdfThumbnailPicker';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { parseRanges } from '@/lib/pdf/pageRanges';
import { selectPdfPages } from '@/lib/pdf/extraTools';
import { downloadBytes, sanitizeFileName } from '@/lib/pdf/utils';

export default function PageSelection({ mode }) {
  const extracting = mode === 'extract';
  const Icon = extracting ? Files : FileMinus2;
  const [file, setFile] = useState(null);
  const [ranges, setRanges] = useState('');
  const [selectedIndexes, setSelectedIndexes] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(null);

  const load = async ([picked]) => {
    setMessage('Opening PDF…');
    try { setFile(await openPdfFile(picked)); setRanges(''); setSelectedIndexes([]); setError(''); }
    catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); }
    finally { setMessage(null); }
  };

  const syncFromInput = (value) => {
    setRanges(value);
    setError('');
    if (!file) return;
    if (!value.trim()) { setSelectedIndexes([]); return; }
    try {
      setSelectedIndexes([...new Set(parseRanges(value, file.pageCount).flatMap((g) => g.indexes))]);
    } catch {
      // Wait for user to finish typing range.
    }
  };

  const syncFromThumbs = (indexes) => {
    setSelectedIndexes(indexes);
    setRanges(formatIndexRanges(indexes));
    setError('');
  };

  const process = async () => {
    try {
      const selected = [...new Set(parseRanges(ranges, file.pageCount).flatMap((group) => group.indexes))];
      const indexes = extracting
        ? selected
        : Array.from({ length: file.pageCount }, (_, index) => index).filter((index) => !selected.includes(index));
      if (!indexes.length) throw new Error('At least one page must remain in the PDF.');
      setError(''); setMessage(extracting ? 'Extracting pages…' : 'Deleting pages…');
      const result = await selectPdfPages(file.bytes, indexes);
      downloadBytes(result, `${sanitizeFileName(file.name)}-${extracting ? 'extracted' : 'trimmed'}.pdf`);
    } catch (e) {
      if (e.message?.includes('page') || e.message?.includes('range') || e.message?.includes('Enter')) setError(e.message);
      else toast({ variant: 'destructive', title: 'Couldn’t process PDF', description: 'Please try again.' });
    } finally { setMessage(null); }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Icon} title={`${extracting ? 'Extract' : 'Delete'} Pages`} description={extracting ? 'Create a new PDF containing only the pages you choose.' : 'Remove unwanted pages and download a clean copy.'} />
        {!file ? <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mx-auto mt-10 max-w-2xl" /> : (
          <div className="mt-10 space-y-5">
            <LoadedPdfCard file={file} onChange={() => { setFile(null); setSelectedIndexes([]); setRanges(''); }} />
            <PdfThumbnailPicker bytes={file.bytes} pageCount={file.pageCount} selectedIndexes={selectedIndexes} onChangeSelected={syncFromThumbs} />
            <div className="rounded-2xl border bg-card p-5">
              <label htmlFor="page-ranges" className="text-sm font-medium">Pages to {extracting ? 'extract' : 'delete'}</label>
              <Input id="page-ranges" value={ranges} onChange={(e) => syncFromInput(e.target.value)} placeholder="Example: 1-3, 5, 8" className="mt-2 h-11" />
              <p className={`mt-2 text-xs ${error ? 'text-destructive' : 'text-muted-foreground'}`}>{error || `Enter page numbers between 1 and ${file.pageCount}, or click thumbnails above.`}</p>
            </div>
            <Button onClick={process} disabled={!ranges.trim()} className="h-11 w-full rounded-xl"><Download className="h-4 w-4" /> {extracting ? 'Extract and download' : 'Delete and download'}</Button>
          </div>
        )}
      </main>
      <ProcessingModal message={message} />
    </div>
  );
}
