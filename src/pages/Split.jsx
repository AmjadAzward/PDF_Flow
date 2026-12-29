import React, { useState } from 'react';
import { FileText, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import PdfThumbnailPicker, { formatIndexRanges } from '@/components/common/PdfThumbnailPicker';
import PDFUploader from '@/components/home/PDFUploader';
import SplitOptions from '@/components/split/SplitOptions';
import SplitResults from '@/components/split/SplitResults';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { parseRanges, everyNPages } from '@/lib/pdf/pageRanges';
import { splitPdf } from '@/lib/pdf/splitPdf';
import { formatBytes, sanitizeFileName } from '@/lib/pdf/utils';

export default function Split() {
  const [file, setFile] = useState(null);
  const [mode, setMode] = useState('ranges');
  const [ranges, setRanges] = useState('');
  const [selectedIndexes, setSelectedIndexes] = useState([]);
  const [every, setEvery] = useState(1);
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState('');
  const baseName = file ? sanitizeFileName(file.name) : 'document';

  const load = async ([f]) => {
    setMessage('Opening PDF…');
    try {
      setFile(await openPdfFile(f));
      setResults(null);
      setRanges('');
      setSelectedIndexes([]);
    } catch (e) {
      toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) });
    } finally {
      setMessage(null);
    }
  };

  const handleRangesChange = (value) => {
    setRanges(value);
    setError('');
    if (!file) return;
    if (!value.trim()) { setSelectedIndexes([]); return; }
    try {
      setSelectedIndexes([...new Set(parseRanges(value, file.pageCount).flatMap((g) => g.indexes))]);
    } catch {
      // Wait for user to complete typing.
    }
  };

  const handleThumbChange = (indexes) => {
    setSelectedIndexes(indexes);
    setRanges(formatIndexRanges(indexes));
    setError('');
  };

  const split = async () => {
    let groups;
    try {
      groups = mode === 'every' ? everyNPages(Number(every), file.pageCount) : parseRanges(ranges, file.pageCount);
    } catch (e) {
      setError(e.message);
      return;
    }
    setError('');
    if (mode === 'extract') {
      groups = [{ label: groups.map((g) => g.label).join('_'), indexes: groups.flatMap((g) => g.indexes) }];
    }
    setMessage('Splitting PDF…');
    try {
      setResults(await splitPdf(file.bytes, groups, baseName));
    } catch {
      toast({ variant: 'destructive', title: 'Failed to generate PDF.', description: 'Please try again.' });
    } finally {
      setMessage(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Scissors} title="Split PDF" description="Pull out pages, split by ranges, or break a document into equal parts." />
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
              <Button variant="ghost" size="sm" onClick={() => { setFile(null); setResults(null); setRanges(''); setSelectedIndexes([]); }}>Change</Button>
            </div>
            <SplitOptions mode={mode} setMode={setMode} ranges={ranges} setRanges={handleRangesChange} every={every} setEvery={setEvery} pageCount={file.pageCount} error={error} />
            {mode !== 'every' && (
              <PdfThumbnailPicker bytes={file.bytes} pageCount={file.pageCount} selectedIndexes={selectedIndexes} onChangeSelected={handleThumbChange} />
            )}
            <Button onClick={split} className="h-11 w-full rounded-xl"><Scissors className="h-4 w-4" /> Split PDF</Button>
            {results && <SplitResults results={results} baseName={baseName} />}
          </div>
        )}
      </main>
      <ProcessingModal message={message} />
    </div>
  );
}
