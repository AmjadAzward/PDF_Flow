import React from 'react';
import { Link } from 'react-router-dom';
import { FileWarning, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COPY = {
  missing: {
    title: 'Draft not found',
    body: 'Local drafts are kept in this browser for seven days. Upload the PDF again to start a new draft.',
  },
  error: { title: 'Unable to open PDF', body: 'This PDF appears to be corrupted or uses an unsupported format.' },
};

export default function EditorStatus({ status, message }) {
  if (status === 'loading') {
    return (
      <div className="grid h-[100dvh] place-items-center bg-canvas">
        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" /> Opening your PDF…
          <Button asChild variant="outline" size="sm" className="mt-2 rounded-lg"><Link to="/">Back to home</Link></Button>
        </div>
      </div>
    );
  }
  const copy = COPY[status] || COPY.error;
  return (
    <div className="grid h-[100dvh] place-items-center bg-background px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          <FileWarning className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-lg font-semibold">{copy.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{status === 'error' && message ? message : copy.body}</p>
        <Button asChild className="mt-6 rounded-lg"><Link to="/">Upload a PDF</Link></Button>
      </div>
    </div>
  );
}
