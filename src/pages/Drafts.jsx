import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock3, FileText, FolderClock, HardDrive, Trash2 } from 'lucide-react';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { privateMode, clearDocumentDrafts, listDocumentDrafts, removeDocument } from '@/lib/pdf/documentStore';
import { formatBytes } from '@/lib/pdf/utils';
import { toast } from '@/components/ui/use-toast';

const formatSaved = (value) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

export default function Drafts() {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => {
    listDocumentDrafts().then(setDrafts).catch(() => toast({ variant: 'destructive', title: 'Could not load local drafts' })).finally(() => setLoading(false));
  }, []);

  const remove = async () => {
    if (!deleting) return;
    try {
      await removeDocument(deleting.id);
      setDrafts((current) => current.filter((draft) => draft.id !== deleting.id));
      setDeleting(null);
      toast({ title: 'Draft permanently deleted from this browser' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not delete local draft' });
    }
  };

  const clear = async () => {
    try {
      await clearDocumentDrafts();
      setDrafts([]); setClearOpen(false);
      toast({ title: 'All local drafts deleted' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not clear local drafts' });
    }
  };

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-5xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={FolderClock} title="Recent drafts" description="Reopen PDFs saved locally in this browser. Draft contents are never uploaded to PdfFlow servers." />
    <div className="mt-8 flex flex-col gap-3 rounded-2xl border bg-card p-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3"><HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><p>{privateMode() ? 'Private mode is on. Turn it off on the home page to see existing drafts.' : 'Drafts older than seven days are removed when opened or listed. Clearing site data removes all local drafts.'}</p></div>
      {drafts.length > 0 && <Button variant="outline" className="shrink-0 text-destructive hover:text-destructive" onClick={() => setClearOpen(true)}><Trash2 className="h-4 w-4" /> Clear all</Button>}
    </div>
    {loading ? <p role="status" className="py-16 text-center text-muted-foreground">Loading local drafts…</p> : drafts.length === 0 ? <section className="mt-8 rounded-3xl border border-dashed bg-card/50 px-6 py-16 text-center"><FileText className="mx-auto h-10 w-10 text-muted-foreground" /><h2 className="mt-4 text-lg font-semibold">No recent drafts</h2><p className="mt-2 text-sm text-muted-foreground">{privateMode() ? 'Download your work before leaving the editor.' : 'Open a PDF and your edits will be saved here automatically.'}</p><Button className="mt-6" onClick={() => navigate('/')}>Open a PDF</Button></section> : <section aria-label="Saved PDF drafts" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{drafts.map((draft) => <article key={draft.id} className="flex min-w-0 flex-col rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></span><div className="min-w-0"><h2 className="truncate font-semibold" title={draft.name}>{draft.name}</h2><p className="mt-1 text-xs text-muted-foreground">{draft.pageCount} {draft.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(draft.size)}</p></div></div>
      <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> Saved {formatSaved(draft.updatedAt)}</p>
      <div className="mt-5 flex gap-2"><Button className="flex-1" onClick={() => navigate(`/editor/${draft.id}`, { state: { from: 'drafts' } })}>Reopen</Button><Button variant="outline" size="icon" aria-label={`Delete ${draft.name}`} onClick={() => setDeleting(draft)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button></div>
    </article>)}</section>}
    <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}><AlertDialogContent className="max-w-sm rounded-2xl"><AlertDialogHeader><AlertDialogTitle>Delete this local draft?</AlertDialogTitle><AlertDialogDescription>{deleting?.name} and all of its saved edits will be permanently removed from this browser. This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete draft</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AlertDialog open={clearOpen} onOpenChange={setClearOpen}><AlertDialogContent className="max-w-sm rounded-2xl"><AlertDialogHeader><AlertDialogTitle>Delete all local drafts?</AlertDialogTitle><AlertDialogDescription>Every locally saved PDF and its edits will be permanently removed from this browser. This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={clear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete all drafts</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main></div>;
}
