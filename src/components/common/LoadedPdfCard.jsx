import React from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/pdf/utils';

export default function LoadedPdfCard({ file, onChange }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">{file.pageCount} pages · {formatBytes(file.size)}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onChange}>Change</Button>
    </div>
  );
}
