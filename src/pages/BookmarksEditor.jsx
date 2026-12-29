import React, { useState } from 'react';
import { ArrowDown, ArrowUp, BookMarked, Download, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import LoadedPdfCard from '@/components/common/LoadedPdfCard';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { readBookmarks, writeBookmarksPdf } from '@/lib/pdf/layoutTools';
import { downloadBytes, sanitizeFileName, uid } from '@/lib/pdf/utils';

export default function BookmarksEditor() {
  const [file, setFile] = useState(null);
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState(null);

  const load = async ([picked]) => {
    setMessage('Opening PDF and reading bookmarks…');
    try {
      const opened = await openPdfFile(picked);
      const existing = await readBookmarks(opened.bytes);
      setFile(opened);
      setItems(existing.map((item) => ({ id: uid(), title: item.title, page: item.page })));
    } catch (error) {
      toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(error) });
    } finally {
      setMessage(null);
    }
  };

  const add = () => {
    const nextPage = items.length ? Math.min(file.pageCount, Number(items[items.length - 1].page) + 1) : 1;
    setItems((current) => [...current, { id: uid(), title: `Section ${current.length + 1}`, page: nextPage }]);
  };

  const update = (id, patch) => setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const remove = (id) => setItems((current) => current.filter((item) => item.id !== id));
  const move = (index, delta) => setItems((current) => {
    const dest = index + delta;
    if (dest < 0 || dest >= current.length) return current;
    const next = [...current];
    [next[index], next[dest]] = [next[dest], next[index]];
    return next;
  });

  const exportPdf = async () => {
    setMessage('Writing bookmarks to PDF…');
    try {
      const clean = items
        .map((item) => ({ title: item.title.trim(), page: Math.min(file.pageCount, Math.max(1, Number(item.page) || 1)) }))
        .filter((item) => item.title);
      const bytes = await writeBookmarksPdf(file.bytes, clean);
      downloadBytes(bytes, `${sanitizeFileName(file.name)}-bookmarked.pdf`);
    } catch {
      toast({ variant: 'destructive', title: 'Could not save bookmarks', description: 'Please try again.' });
    } finally {
      setMessage(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-12">
        <ToolPageHeader
          icon={BookMarked}
          title="Bookmarks Editor"
          description="Add, rename, reorder, or remove clickable table-of-contents bookmarks inside your PDF."
        />

        {!file ? (
          <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mt-10" />
        ) : (
          <div className="mt-10 space-y-5">
            <LoadedPdfCard file={file} onChange={() => { setFile(null); setItems([]); }} />

            <div className="rounded-2xl border bg-card p-4">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Bookmarks ({items.length})</h2>
                <Button type="button" size="sm" variant="outline" onClick={add}>
                  <Plus className="h-4 w-4" /> Add bookmark
                </Button>
              </div>

              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed py-10 text-center text-xs text-muted-foreground">
                  No bookmarks yet. Click “Add bookmark” to create a clickable outline.
                </p>
              ) : (
                <ol className="space-y-2.5">
                  {items.map((item, index) => (
                    <li key={item.id} className="flex items-center gap-2 rounded-xl border bg-background p-2.5">
                      <Input
                        value={item.title}
                        onChange={(event) => update(item.id, { title: event.target.value })}
                        placeholder="Bookmark title"
                        aria-label={`Bookmark ${index + 1} title`}
                        className="h-9 flex-1"
                      />
                      <Input
                        type="number"
                        min={1}
                        max={file.pageCount}
                        value={item.page}
                        onChange={(event) => update(item.id, { page: event.target.value })}
                        aria-label={`Bookmark ${index + 1} page number`}
                        className="h-9 w-20 text-center tabular-nums"
                      />
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move bookmark up">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={index === items.length - 1} onClick={() => move(index, 1)} aria-label="Move bookmark down">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(item.id)} aria-label="Delete bookmark">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <Button onClick={exportPdf} className="h-11 w-full rounded-xl">
              <Download className="h-4 w-4" /> Save &amp; download PDF
            </Button>
          </div>
        )}
      </main>
      <ProcessingModal message={message} />
    </div>
  );
}
