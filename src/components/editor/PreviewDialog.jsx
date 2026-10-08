import React from 'react';
import { Download } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function PreviewDialog({ url, onClose, onDownload }) {
  const close = () => {
    if (url) URL.revokeObjectURL(url);
    onClose();
  };
  return (
    <Dialog open={!!url} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-4 rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>This is exactly what your downloaded PDF will look like.</DialogDescription>
        </DialogHeader>
        {url && <iframe title="PDF preview" src={url} className="min-h-0 flex-1 rounded-xl border bg-canvas" />}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={close} className="rounded-lg">Close</Button>
          <Button onClick={() => { close(); onDownload(); }} className="rounded-lg"><Download className="h-4 w-4" /> Download PDF</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}