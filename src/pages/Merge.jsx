import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Combine, Download, PencilLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PrivacyNote from '@/components/common/PrivacyNote';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import MergeFileList from '@/components/merge/MergeFileList';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { createDocument } from '@/lib/pdf/documentStore';
import { buildPdf } from '@/lib/pdf/exportPdf';
import { movePage } from '@/lib/pdf/pageOps';
import { downloadBytes } from '@/lib/pdf/utils';

export default function Merge() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState(null);
  const totalPages = files.reduce((s, f) => s + f.pageCount, 0);

  const addFiles = async (list) => {
    setMessage('Reading files…');
    for (const f of list) {
      try {
        const src = await openPdfFile(f);
        setFiles((prev) => [...prev, src]);
      } catch (e) {
        toast({ variant: 'destructive', title: `Couldn’t add ${f.name}`, description: friendlyError(e) });
      }
    }
    setMessage(null);
  };

  const openInEditor = () => navigate(`/editor/${createDocument('merged.pdf', files)}`);

  const download = async () => {
    setMessage('Merging PDFs…');
    try {
      const pages = files.flatMap((f) => Array.from({ length: f.pageCount }, (_, i) => ({ srcId: f.id, index: i, rotation: 0, elements: [] })));
      downloadBytes(await buildPdf(files, pages), 'merged.pdf');
    } catch {
      toast({ variant: 'destructive', title: 'Failed to generate PDF.', description: 'Please try again.' });
    } finally {
      setMessage(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Combine} title="Merge PDFs" description="Combine several PDFs into one. Drag to set the order, then merge." />
        <PDFUploader multiple title={files.length ? 'Add more PDFs' : 'Drop PDFs here'} subtitle="Select two or more files" onFiles={addFiles} className="mt-10 py-9" />
        {files.length > 0 && (
          <div className="mt-6 space-y-4">
            <MergeFileList
              files={files}
              onReorder={(from, to) => setFiles((fs) => movePage(fs, from, to))}
              onRemove={(id) => setFiles((fs) => fs.filter((f) => f.id !== id))}
            />
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border bg-card p-4 sm:flex-row">
              <p className="text-sm text-muted-foreground">
                {files.length} files · <span className="tabular-nums">{totalPages}</span> pages
              </p>
              <div className="flex gap-2">
                <Button variant="outline" disabled={files.length < 2} onClick={download} className="rounded-lg"><Download className="h-4 w-4" /> Download</Button>
                <Button disabled={files.length < 2} onClick={openInEditor} className="rounded-lg"><PencilLine className="h-4 w-4" /> Merge & edit</Button>
              </div>
            </div>
          </div>
        )}
        <PrivacyNote className="mx-auto mt-12 max-w-md justify-center text-center" />
      </main>
      <ProcessingModal message={message} />
    </div>
  );
}