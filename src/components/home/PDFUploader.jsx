import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { MAX_UPLOAD_SIZE_MB } from '@/lib/pdf/config';
import { cn } from '@/lib/utils';

export default function PDFUploader({ onFiles, multiple = false, title, subtitle, className }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const handle = (list) => {
    const files = Array.from(list || []);
    if (files.length) onFiles(multiple ? files : [files[0]]);
  };
  const open = () => inputRef.current?.click();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={title}
      onClick={open}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
      className={cn(
        'group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center transition-all duration-200',
        'hover:border-primary/50 hover:shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        over && 'scale-[1.01] border-primary bg-primary/5',
        className
      )}
    >
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform duration-300 group-hover:-translate-y-1">
        <Upload className="h-6 w-6" />
      </div>
      <p className="mt-5 text-base font-semibold">{title}</p>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
      <p className="mt-4 text-xs text-muted-foreground">PDF only · up to {MAX_UPLOAD_SIZE_MB} MB</p>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => { handle(e.target.files); e.target.value = ''; }}
      />
    </div>
  );
}