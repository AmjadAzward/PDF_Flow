import React from 'react';
import { Archive, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createZip } from '@/lib/pdf/zip';
import { downloadBytes, formatBytes } from '@/lib/pdf/utils';

export default function SplitResults({ results, baseName }) {
  return (
    <div className="rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="text-sm font-semibold">Ready to download</h2>
          <p className="text-xs text-muted-foreground">{results.length} {results.length === 1 ? 'file' : 'files'}</p>
        </div>
        {results.length > 1 && (
          <Button size="sm" className="rounded-lg" onClick={() => downloadBytes(createZip(results), `${baseName}-split.zip`)}>
            <Archive className="h-4 w-4" /> Download ZIP
          </Button>
        )}
      </div>
      <ul className="scrollbar-thin max-h-80 divide-y overflow-y-auto">
        {results.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-4 py-3">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{r.name}</p>
              <p className="text-xs text-muted-foreground">{r.pageCount} {r.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(r.data.length)}</p>
            </div>
            <Button variant="ghost" size="sm" aria-label={`Download ${r.name}`} onClick={() => downloadBytes(r.data, r.name)}>
              <Download className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}