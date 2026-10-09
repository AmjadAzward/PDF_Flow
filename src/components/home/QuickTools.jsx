import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Combine, FileImage, FileMinus2, Files, GripVertical, Hash, LockKeyhole, Minimize2, PenLine, PencilLine, RotateCw, Scissors, Stamp } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function QuickTools({ onPick }) {
  const navigate = useNavigate();
  const tools = [
    { label: 'Edit PDF', desc: 'Text, images, shapes & drawing', icon: PencilLine, run: () => onPick() },
    { label: 'Merge', desc: 'Combine files into one', icon: Combine, run: () => navigate('/merge') },
    { label: 'Split', desc: 'Separate pages or ranges', icon: Scissors, run: () => navigate('/split') },
    { label: 'Sign', desc: 'Draw or upload a signature', icon: PenLine, run: () => onPick('?tool=signature') },
    { label: 'Compress', desc: 'Shrink file size', icon: Minimize2, run: () => navigate('/compress') },
    { label: 'Watermark', desc: 'Stamp text or a logo', icon: Stamp, run: () => navigate('/watermark') },
    { label: 'Page Numbers', desc: 'Number every page', icon: Hash, run: () => navigate('/page-numbers') },
    { label: 'Rotate', desc: 'Turn pages around', icon: RotateCw, run: () => navigate('/rotate') },
    { label: 'Images to PDF', desc: 'Combine JPG and PNG files', icon: FileImage, run: () => navigate('/images-to-pdf') },
    { label: 'Extract Pages', desc: 'Save only selected pages', icon: Files, run: () => navigate('/extract-pages') },
    { label: 'Delete Pages', desc: 'Remove unwanted pages', icon: FileMinus2, run: () => navigate('/delete-pages') },
    { label: 'Reorder Pages', desc: 'Arrange pages your way', icon: GripVertical, run: () => navigate('/reorder-pages') },
    { label: 'Protect PDF', desc: 'Secure a PDF with a password', icon: LockKeyhole, run: () => navigate('/protect') },
  ];

  return (
    <section className="relative mt-20 overflow-hidden rounded-[2rem] bg-foreground p-6 shadow-[0_25px_70px_-35px_hsl(var(--foreground)/0.8)] sm:p-8 dark:bg-card dark:shadow-none dark:ring-1 dark:ring-white/10">
      <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full bg-primary/35 blur-3xl dark:hidden" />
      <div className="relative flex items-center justify-between gap-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-background/65 dark:text-muted-foreground">Quick tools</h2>
        <span className="h-px flex-1 bg-background/15 dark:bg-white/10" />
        <span className="font-display text-xl italic text-primary">Pick a flow</span>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tools.map((t, i) => (
          <motion.button
            key={t.label}
            type="button"
            disabled={t.soon}
            onClick={t.run}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04, duration: 0.4 }}
            className={cn(
              'group relative flex flex-col items-start rounded-2xl border border-background/10 bg-background p-4 text-left text-foreground transition-all duration-200 dark:border-white/10 dark:bg-background',
              t.soon ? 'cursor-not-allowed opacity-55' : 'hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-xl dark:hover:border-white/25 dark:hover:bg-white/[0.04] dark:hover:text-foreground dark:hover:shadow-none'
            )}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-foreground text-background transition-colors group-hover:bg-background group-hover:text-primary dark:bg-muted dark:text-foreground">
              <t.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <span className="mt-4 text-sm font-semibold">{t.label}</span>
            <span className="mt-0.5 text-xs text-muted-foreground transition-colors group-hover:text-primary-foreground/75">{t.desc}</span>
            {t.soon ? (
              <span className="absolute right-3 top-3 rounded-full bg-muted px-1.5 text-[10px] font-medium uppercase text-muted-foreground">Soon</span>
            ) : (
              <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-primary opacity-0 transition-opacity group-hover:text-primary-foreground group-hover:opacity-100" />
            )}
          </motion.button>
        ))}
      </div>
    </section>
  );
}
