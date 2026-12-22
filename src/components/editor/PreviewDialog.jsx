import React from 'react';
import { Download } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import PreviewPages from '@/components/editor/PreviewPages';

export default function PreviewDialog({ bytes, onClose, onDownload }) {
  return (
    <Dialog open={!!bytes} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-4 rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>This is exactly what your downloaded PDF will look like.</DialogDescription>
        </DialogHeader>
        {bytes && <PreviewPages bytes={bytes} />}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} className="rounded-lg">Close</Button>
          <Button onClick={() => { onClose(); onDownload(); }} className="rounded-lg"><Download className="h-4 w-4" /> Download PDF</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}