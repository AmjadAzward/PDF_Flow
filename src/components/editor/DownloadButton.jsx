import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DownloadButton({ onClick }) {
  return (
    <Button onClick={onClick} size="sm" aria-label="Download PDF" title="Download PDF (Ctrl+S)" className="h-9 gap-1.5 rounded-lg px-3 shadow-sm">
      <Download className="h-4 w-4" />
      <span className="hidden sm:inline">Download</span>
    </Button>
  );
}