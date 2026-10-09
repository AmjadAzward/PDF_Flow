import React, { useState } from 'react';
import { Download, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import LoadedPdfCard from '@/components/common/LoadedPdfCard';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { protectPdf } from '@/lib/pdf/extraTools';
import { downloadBytes, sanitizeFileName } from '@/lib/pdf/utils';

export default function Protect() {
  const [file, setFile] = useState(null); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState(null); const [progress, setProgress] = useState(null);
  const load = async ([picked]) => { setMessage('Opening PDF…'); try { setFile(await openPdfFile(picked)); } catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); } finally { setMessage(null); } };
  const protect = async () => {
    if (password.length < 4) return toast({ variant: 'destructive', title: 'Password is too short', description: 'Use at least 4 characters.' });
    if (password !== confirm) return toast({ variant: 'destructive', title: 'Passwords don’t match' });
    setMessage('Protecting PDF…'); setProgress(0);
    try { downloadBytes(await protectPdf(file.bytes, password, (p) => setProgress(Math.round(p * 100))), `${sanitizeFileName(file.name)}-protected.pdf`); }
    catch { toast({ variant: 'destructive', title: 'Couldn’t protect PDF', description: 'Please try again.' }); }
    finally { setMessage(null); setProgress(null); }
  };
  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={LockKeyhole} title="Protect PDF" description="Add a password so only people you trust can open the document." />
    {!file ? <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mt-10" /> : <div className="mt-10 space-y-5">
      <LoadedPdfCard file={file} onChange={() => { setFile(null); setPassword(''); setConfirm(''); }} />
      <div className="space-y-4 rounded-2xl border bg-card p-5"><div><label htmlFor="password" className="text-sm font-medium">Password</label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11" /></div><div><label htmlFor="confirm-password" className="text-sm font-medium">Confirm password</label><Input id="confirm-password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 h-11" /></div><p className="text-xs text-muted-foreground">Protection recreates each page visually, so form fields and selectable text are flattened.</p></div>
      <Button onClick={protect} disabled={!password || !confirm} className="h-11 w-full rounded-xl"><Download className="h-4 w-4" /> Protect and download</Button>
    </div>}
  </main><ProcessingModal message={message} progress={progress} /></div>;
}
