import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PDFUploader from '@/components/home/PDFUploader';
import ProcessingModal from '@/components/common/ProcessingModal';
import { renderVisualDiff } from '@/lib/pdf/layoutTools';
import { cn } from '@/lib/utils';

export default function VisualDiff() {
  const [files, setFiles] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [view, setView] = useState('side-by-side');
  const [diff, setDiff] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (files.length < 2) { setDiff(null); return undefined; }
    let cancelled = false;
    setMessage(`Comparing page ${pageNumber}…`);
    Promise.all([files[0].arrayBuffer(), files[1].arrayBuffer()])
      .then(([left, right]) => renderVisualDiff(new Uint8Array(left), new Uint8Array(right), pageNumber))
      .then((res) => { if (!cancelled) setDiff(res); })
      .catch(() => {
        if (!cancelled) toast({ variant: 'destructive', title: 'Could not compare PDFs', description: 'Check that both files are valid, unlocked PDFs.' });
      })
      .finally(() => { if (!cancelled) setMessage(null); });
    return () => { cancelled = true; };
  }, [files, pageNumber]);

  const totalPages = diff ? Math.max(diff.leftCount, diff.rightCount) : 1;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-12">
        <ToolPageHeader
          icon={Scale}
          title="Visual PDF Diff"
          description="Compare two PDF documents side by side and highlight visual pixel differences directly in your browser."
        />

        {files.length < 2 ? (
          <PDFUploader
            multiple
            title="Drop two PDFs to compare"
            subtitle="or click to select Original and Revised PDFs"
            onFiles={(picked) => {
              const next = picked.slice(0, 2);
              if (next.length < 2) {
                toast({ title: 'Select two PDFs', description: 'Choose both documents to run a visual comparison.' });
              }
              setFiles(next);
              setPageNumber(1);
            }}
            className="mx-auto mt-10 max-w-2xl"
          />
        ) : (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="max-w-[16rem] truncate rounded-lg bg-muted px-2.5 py-1 font-medium">{files[0].name}</span>
                <span className="text-xs text-muted-foreground">vs</span>
                <span className="max-w-[16rem] truncate rounded-lg bg-muted px-2.5 py-1 font-medium">{files[1].name}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setFiles([]); setDiff(null); setPageNumber(1); }}>
                <RotateCw className="h-3.5 w-3.5" /> Change files
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3">
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="icon" className="h-9 w-9" disabled={pageNumber <= 1} onClick={() => setPageNumber((p) => p - 1)} aria-label="Previous page">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[6.5rem] text-center text-sm font-medium tabular-nums">
                  Page {pageNumber} of {totalPages}
                </span>
                <Button variant="outline" size="icon" className="h-9 w-9" disabled={pageNumber >= totalPages} onClick={() => setPageNumber((p) => p + 1)} aria-label="Next page">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {diff && (
                <div className="flex items-center gap-3 text-xs">
                  <span className={cn(
                    'rounded-full px-3 py-1 font-medium',
                    diff.diffPercent < 0.05
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  )}>
                    {diff.diffPercent < 0.05 ? 'Identical visually' : `${diff.diffPercent.toFixed(2)}% pixels changed`}
                  </span>
                  <span className="hidden items-center gap-1.5 text-muted-foreground sm:inline-flex">
                    <span className="h-2.5 w-2.5 rounded-sm bg-red-600" /> Removed
                  </span>
                  <span className="hidden items-center gap-1.5 text-muted-foreground sm:inline-flex">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Added
                  </span>
                </div>
              )}

              <div className="inline-flex rounded-xl border bg-muted/50 p-1 text-xs font-medium">
                {[['side-by-side', 'Side by side'], ['diff', 'Diff overlay']].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setView(id)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 transition-colors',
                      view === id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {diff && (
              view === 'side-by-side' ? (
                <div className="grid gap-4 lg:grid-cols-3">
                  <figure className="rounded-2xl border bg-card p-3">
                    <figcaption className="mb-2 truncate text-xs font-semibold text-muted-foreground">Original · {files[0].name}</figcaption>
                    {diff.leftUrl ? <img src={diff.leftUrl} alt="Original PDF page" className="w-full rounded-lg border bg-white" /> : <p className="py-16 text-center text-xs text-muted-foreground">No page {pageNumber}</p>}
                  </figure>
                  <figure className="rounded-2xl border bg-card p-3">
                    <figcaption className="mb-2 truncate text-xs font-semibold text-muted-foreground">Revised · {files[1].name}</figcaption>
                    {diff.rightUrl ? <img src={diff.rightUrl} alt="Revised PDF page" className="w-full rounded-lg border bg-white" /> : <p className="py-16 text-center text-xs text-muted-foreground">No page {pageNumber}</p>}
                  </figure>
                  <figure className="rounded-2xl border border-primary/30 bg-card p-3">
                    <figcaption className="mb-2 text-xs font-semibold text-primary dark:text-orange-400">Visual differences</figcaption>
                    <img src={diff.diffUrl} alt="Visual difference highlight" className="w-full rounded-lg border bg-white" />
                  </figure>
                </div>
              ) : (
                <figure className="mx-auto max-w-3xl rounded-2xl border bg-card p-4">
                  <figcaption className="mb-3 text-xs font-semibold text-muted-foreground">Highlighted pixel diff (page {pageNumber})</figcaption>
                  <img src={diff.diffUrl} alt="Visual difference overlay" className="w-full rounded-lg border bg-white" />
                </figure>
              )
            )}
          </div>
        )}
      </main>
      <ProcessingModal message={message} />
    </div>
  );
}
