import React, { useRef, useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { MAX_UPLOAD_SIZE_MB } from '@/lib/pdf/config';
import { cn } from '@/lib/utils';

export default function PDFUploader({
  onFiles,
  multiple = false,
  title,
  subtitle,
  className,
  accept = 'application/pdf,.pdf',
  hint = `PDF only · up to ${MAX_UPLOAD_SIZE_MB} MB`,
  icon: Icon = Upload,
  capture,
}) {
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
      onClick={open}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
      className={cn(
        'group relative flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-border/80 bg-card/90 p-2.5 shadow-[0_24px_60px_-32px_hsl(var(--foreground)/0.22)] backdrop-blur transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_28px_70px_-30px_hsl(var(--primary)/0.28)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'dark:bg-card/80 dark:shadow-none dark:hover:border-primary/50',
        over && 'scale-[1.01] border-primary shadow-[0_28px_70px_-28px_hsl(var(--primary)/0.38)]',
        className
      )}
    >
      <div
        className={cn(
          'flex w-full flex-col items-center justify-center rounded-[1.25rem] border border-dashed border-border bg-muted/35 px-6 py-11 text-center transition-colors duration-200',
          'group-hover:border-primary/45 group-hover:bg-primary/[0.035]',
          over && 'border-primary bg-primary/[0.06]'
        )}
      >
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 ring-4 ring-primary/10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
          <Icon className="h-6 w-6" strokeWidth={1.9} />
        </div>
        <p className="mt-5 text-lg font-semibold tracking-tight text-foreground">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>

        <span className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl bg-foreground px-4 text-xs font-semibold text-background shadow-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground dark:bg-primary dark:text-primary-foreground">
          Choose {multiple ? 'files' : 'file'}
        </span>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{hint}</span>
          <span className="hidden h-1 w-1 rounded-full bg-border sm:inline-block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Stays on your device
          </span>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        capture={capture}
        multiple={multiple}
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => { handle(e.target.files); e.target.value = ''; }}
      />
    </div>
  );
}
