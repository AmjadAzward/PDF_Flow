import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Archive, ArrowUpRight, Camera, Combine, Crop, FileCheck2, FileImage,
  FileMinus2, FileOutput, FileSearch, FileSpreadsheet, Files, FileText,
  FileType2, FormInput, GripVertical, Hash, Image, Layers, ListChecks,
  LockKeyhole, LockOpen, Minimize2, PaintBucket, PenLine, PencilLine,
  RotateCw, ScanText, Scale, Scissors, Search, ShieldAlert, ShieldCheck,
  Stamp, Workflow, Wrench, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function QuickTools({ onPick }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const pick = (params = '') => onPick ? onPick(params) : navigate(`/${params}#upload`);

  const sections = useMemo(() => [
    {
      id: 'edit',
      title: 'Edit & annotate',
      shortLabel: 'Edit',
      description: 'Add content, signatures and finishing details',
      accent: 'bg-primary/10 text-primary ring-primary/15 dark:bg-orange-500/15 dark:text-orange-400 dark:ring-orange-500/20',
      tools: [
        { label: 'Edit PDF', desc: 'Text, images, shapes & drawing', icon: PencilLine, run: () => pick() },
        { label: 'Sign', desc: 'Draw or upload a signature', icon: PenLine, run: () => pick('?tool=signature') },
        { label: 'Watermark', desc: 'Stamp text or a logo', icon: Stamp, run: () => navigate('/watermark') },
        { label: 'Page Numbers', desc: 'Number every page', icon: Hash, run: () => navigate('/page-numbers') },
        { label: 'Header & Footer', desc: 'Repeat text on every page', icon: FileOutput, run: () => navigate('/tools/header-footer') },
        { label: 'Redact PDF', desc: 'Remove sensitive information', icon: ShieldAlert, run: () => pick('?tool=redact') },
        { label: 'Fill PDF Forms', desc: 'Complete existing form fields', icon: FormInput, run: () => navigate('/tools/fill-forms') },
        { label: 'PDF Metadata', desc: 'Edit document properties', icon: FileSearch, run: () => navigate('/tools/metadata') },
      ],
    },
    {
      id: 'organize',
      title: 'Organize pages',
      shortLabel: 'Organize',
      description: 'Combine, separate and arrange pages',
      accent: 'bg-sky-500/10 text-sky-700 ring-sky-500/15 dark:text-sky-400',
      tools: [
        { label: 'Merge', desc: 'Combine files into one', icon: Combine, run: () => navigate('/merge') },
        { label: 'Split', desc: 'Separate pages or ranges', icon: Scissors, run: () => navigate('/split') },
        { label: 'Extract Pages', desc: 'Save only selected pages', icon: Files, run: () => navigate('/extract-pages') },
        { label: 'Delete Pages', desc: 'Remove unwanted pages', icon: FileMinus2, run: () => navigate('/delete-pages') },
        { label: 'Reorder Pages', desc: 'Arrange pages your way', icon: GripVertical, run: () => navigate('/reorder-pages') },
        { label: 'Rotate', desc: 'Turn pages around', icon: RotateCw, run: () => navigate('/rotate') },
        { label: 'Crop PDF', desc: 'Trim page margins', icon: Crop, run: () => navigate('/tools/crop') },
        { label: 'Background', desc: 'Add color behind pages', icon: PaintBucket, run: () => navigate('/tools/background') },
      ],
    },
    {
      id: 'convert',
      title: 'Convert',
      shortLabel: 'Convert',
      description: 'Move seamlessly between PDF and other formats',
      accent: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/15 dark:text-emerald-400',
      tools: [
        { label: 'Images to PDF', desc: 'Combine JPG and PNG files', icon: FileImage, run: () => navigate('/images-to-pdf') },
        { label: 'PDF to Image', desc: 'Export pages as JPG or PNG', icon: Image, run: () => navigate('/tools/pdf-to-image') },
        { label: 'PDF to Text', desc: 'Extract readable text', icon: FileText, run: () => navigate('/tools/pdf-to-text') },
        { label: 'PDF to Word', desc: 'Create a Word-compatible file', icon: FileType2, run: () => navigate('/tools/pdf-to-word') },
        { label: 'OCR', desc: 'Recognize document text', icon: ScanText, run: () => navigate('/tools/ocr') },
      ],
    },
    {
      id: 'optimize',
      title: 'Optimize & secure',
      shortLabel: 'Secure',
      description: 'Reduce file size and protect access',
      accent: 'bg-amber-500/10 text-amber-700 ring-amber-500/15 dark:text-amber-400',
      tools: [
        { label: 'Compress', desc: 'Shrink file size', icon: Minimize2, run: () => navigate('/compress') },
        { label: 'Protect PDF', desc: 'Secure a PDF with a password', icon: LockKeyhole, run: () => navigate('/protect') },
        { label: 'Unlock PDF', desc: 'Remove known password protection', icon: LockOpen, run: () => navigate('/tools/unlock') },
        { label: 'Grayscale PDF', desc: 'Convert pages to black and white', icon: Layers, run: () => navigate('/tools/grayscale') },
        { label: 'Flatten PDF', desc: 'Make form fields permanent', icon: FileCheck2, run: () => navigate('/tools/flatten') },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced tools',
      shortLabel: 'Advanced',
      description: 'Local automation, sanitization and inspection',
      accent: 'bg-violet-500/10 text-violet-700 ring-violet-500/15 dark:text-violet-400',
      tools: [
        { label: 'Batch Processing', desc: 'Process multiple PDFs together', icon: ListChecks, run: () => navigate('/tools/batch') },
        { label: 'Workflow Builder', desc: 'Run a reusable cleanup sequence', icon: Workflow, run: () => navigate('/tools/workflow') },
        { label: 'Searchable PDF OCR', desc: 'Add a searchable text layer', icon: ScanText, run: () => navigate('/tools/searchable-ocr') },
        { label: 'Scan to PDF', desc: 'Capture pages with your camera', icon: Camera, run: () => navigate('/scan-to-pdf') },
        { label: 'PDF to CSV', desc: 'Export text for spreadsheets', icon: FileSpreadsheet, run: () => navigate('/tools/pdf-to-csv') },
        { label: 'Privacy Sanitizer', desc: 'Remove identifying document data', icon: ShieldCheck, run: () => navigate('/tools/sanitize') },
        { label: 'Search & Redact', desc: 'Find and cover searchable text', icon: ShieldAlert, run: () => navigate('/tools/smart-redact') },
        { label: 'Archive-ready PDF', desc: 'Normalize PDF with a report', icon: Archive, run: () => navigate('/tools/pdf-a') },
        { label: 'Compare PDFs', desc: 'Find page-level text differences', icon: Scale, run: () => navigate('/tools/compare') },
        { label: 'Repair PDF', desc: 'Rebuild a damaged file', icon: Wrench, run: () => navigate('/tools/repair') },
      ],
    },
  ], [navigate, onPick]);

  const totalTools = sections.reduce((sum, section) => sum + section.tools.length, 0);
  const normalizedQuery = query.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    return sections
      .filter((section) => activeCategory === 'all' || section.id === activeCategory)
      .map((section) => ({
        ...section,
        tools: normalizedQuery
          ? section.tools.filter((tool) =>
              tool.label.toLowerCase().includes(normalizedQuery)
              || tool.desc.toLowerCase().includes(normalizedQuery)
              || section.title.toLowerCase().includes(normalizedQuery)
            )
          : section.tools,
      }))
      .filter((section) => section.tools.length > 0);
  }, [activeCategory, normalizedQuery, sections]);

  return (
    <section id="quick-tools" className="mt-20 scroll-mt-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary dark:text-orange-400">Toolkit</p>
          <h2 className="mt-1 font-display text-4xl tracking-tight sm:text-5xl">
            Every PDF flow, <span className="italic text-primary dark:text-orange-400">one place.</span>
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${totalTools} tools…`}
            aria-label="Search PDF tools"
            className="h-10 w-full rounded-xl border border-border/80 bg-card pl-10 pr-9 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="Tool categories" className="mt-6 flex flex-wrap gap-2">
        {[{ id: 'all', shortLabel: 'All tools' }, ...sections].map((tab) => {
          const selected = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveCategory(tab.id)}
              className={cn(
                'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium transition-all',
                selected
                  ? 'border-foreground bg-foreground text-background shadow-sm dark:border-primary dark:bg-primary dark:text-primary-foreground'
                  : 'border-border/80 bg-card/80 text-muted-foreground hover:border-primary/40 hover:text-foreground'
              )}
            >
              {tab.shortLabel}
            </button>
          );
        })}
      </div>

      {visibleSections.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <Search className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No tools match “{query}”</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setActiveCategory('all'); }}
            className="mt-4 inline-flex h-9 items-center rounded-xl border border-border bg-card px-4 text-xs font-semibold hover:border-primary/40 hover:bg-accent"
          >
            Show all tools
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleSections.map((section, sectionIndex) => {
            const fullWidth = visibleSections.length === 1 || (visibleSections.length % 2 === 1 && sectionIndex === visibleSections.length - 1);
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(sectionIndex * 0.05, 0.2), duration: 0.35 }}
                className={cn(
                  'flex flex-col rounded-3xl border border-border/80 bg-card/85 p-5 shadow-[0_16px_45px_-34px_hsl(var(--foreground)/0.25)] backdrop-blur dark:bg-card/70 dark:shadow-none',
                  fullWidth && 'lg:col-span-2'
                )}
              >
                <div className="mb-4 flex items-start justify-between gap-3 border-b border-border/60 pb-4">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">{section.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{section.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {section.tools.length}
                  </span>
                </div>

                <div className={cn(
                  'grid grid-cols-1 gap-2.5 sm:grid-cols-2',
                  fullWidth && 'lg:grid-cols-3'
                )}>
                  {section.tools.map((tool, toolIndex) => (
                    <button
                      key={tool.label}
                      type="button"
                      onClick={tool.run}
                      className={cn(
                        'group relative flex items-start gap-3.5 rounded-2xl border border-border/60 bg-background/70 p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[0_10px_28px_-18px_hsl(var(--primary)/0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-background/40 dark:hover:bg-accent/60 dark:hover:shadow-none',
                        fullWidth && section.tools.length % 3 === 1 && toolIndex === section.tools.length - 1 && 'sm:col-span-2 lg:col-span-3'
                      )}
                    >
                      <span className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105',
                        section.accent
                      )}>
                        <tool.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1 pr-4">
                        <span className="block truncate text-sm font-semibold text-foreground">{tool.label}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{tool.desc}</span>
                      </span>
                      <ArrowUpRight className="absolute right-3 top-3.5 h-3.5 w-3.5 translate-y-0.5 text-primary opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
