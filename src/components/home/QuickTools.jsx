import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Archive, ArrowUpRight, Camera, Combine, Crop, FileCheck2, FileImage, FileMinus2, FileOutput, FileSearch, FileSpreadsheet, Files, FileText, FileType2, FormInput, GripVertical, Hash, Image, Layers, ListChecks, LockKeyhole, LockOpen, Minimize2, PaintBucket, PenLine, PencilLine, RotateCw, ScanText, Scale, Scissors, ShieldAlert, ShieldCheck, Stamp, Workflow, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function QuickTools({ onPick }) {
  const navigate = useNavigate();
  const pick = (query = '') => onPick ? onPick(query) : navigate(`/${query}#upload`);
  const sections = [
    {
      title: 'Edit & annotate',
      description: 'Add content and finishing details',
      tools: [
        { label: 'Edit PDF', desc: 'Text, images, shapes & drawing', icon: PencilLine, run: () => pick() },
        { label: 'Sign', desc: 'Draw or upload a signature', icon: PenLine, run: () => pick('?tool=signature') },
        { label: 'Watermark', desc: 'Stamp text or a logo', icon: Stamp, run: () => navigate('/watermark') },
        { label: 'Page Numbers', desc: 'Number every page', icon: Hash, run: () => navigate('/page-numbers') },
        { label: 'Header & Footer', desc: 'Repeat text on every page', icon: FileOutput, run: () => navigate('/tools/header-footer') },
        { label: 'Redact PDF', desc: 'Remove sensitive information', icon: ShieldAlert, run: () => pick('?tool=redact') },
        { label: 'Fill PDF Forms', desc: 'Complete existing form fields', icon: FormInput, pro: true, run: () => navigate('/tools/fill-forms') },
        { label: 'PDF Metadata', desc: 'Edit document properties', icon: FileSearch, run: () => navigate('/tools/metadata') },
      ],
    },
    {
      title: 'Organize pages',
      description: 'Combine, separate and arrange pages',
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
      title: 'Convert',
      description: 'Create a PDF from other formats',
      tools: [
        { label: 'Images to PDF', desc: 'Combine JPG and PNG files', icon: FileImage, run: () => navigate('/images-to-pdf') },
        { label: 'PDF to Image', desc: 'Export pages as JPG or PNG', icon: Image, run: () => navigate('/tools/pdf-to-image') },
        { label: 'PDF to Text', desc: 'Extract readable text', icon: FileText, run: () => navigate('/tools/pdf-to-text') },
        { label: 'PDF to Word', desc: 'Create a Word-compatible file', icon: FileType2, pro: true, run: () => navigate('/tools/pdf-to-word') },
        { label: 'OCR', desc: 'Recognize document text', icon: ScanText, pro: true, run: () => navigate('/tools/ocr') },
      ],
    },
    {
      title: 'Optimize & secure',
      description: 'Reduce size and control access',
      tools: [
        { label: 'Compress', desc: 'Shrink file size', icon: Minimize2, run: () => navigate('/compress') },
        { label: 'Protect PDF', desc: 'Secure a PDF with a password', icon: LockKeyhole, run: () => navigate('/protect') },
        { label: 'Unlock PDF', desc: 'Remove known password protection', icon: LockOpen, run: () => navigate('/tools/unlock') },
        { label: 'Grayscale PDF', desc: 'Convert pages to black and white', icon: Layers, run: () => navigate('/tools/grayscale') },
        { label: 'Flatten PDF', desc: 'Make form fields permanent', icon: FileCheck2, pro: true, run: () => navigate('/tools/flatten') },
      ],
    },
    {
      title: 'Pro tools',
      description: 'Advanced local processing and automation',
      tools: [
        { label: 'Batch Processing', desc: 'Process multiple PDFs together', icon: ListChecks, pro: true, run: () => navigate('/tools/batch') },
        { label: 'Workflow Builder', desc: 'Run a reusable cleanup sequence', icon: Workflow, pro: true, run: () => navigate('/tools/workflow') },
        { label: 'Searchable PDF OCR', desc: 'Add a searchable text layer', icon: ScanText, pro: true, run: () => navigate('/tools/searchable-ocr') },
        { label: 'Scan to PDF', desc: 'Capture pages with your camera', icon: Camera, pro: true, run: () => navigate('/scan-to-pdf') },
        { label: 'PDF to CSV', desc: 'Export text for spreadsheets', icon: FileSpreadsheet, pro: true, run: () => navigate('/tools/pdf-to-csv') },
        { label: 'Privacy Sanitizer', desc: 'Remove identifying document data', icon: ShieldCheck, pro: true, run: () => navigate('/tools/sanitize') },
        { label: 'Search & Redact', desc: 'Permanently hide matching text', icon: ShieldAlert, pro: true, run: () => navigate('/tools/smart-redact') },
        { label: 'Archive-ready PDF', desc: 'Normalize PDF with a report', icon: Archive, pro: true, run: () => navigate('/tools/pdf-a') },
        { label: 'Compare PDFs', desc: 'Find page-level text differences', icon: Scale, pro: true, run: () => navigate('/tools/compare') },
        { label: 'Repair PDF', desc: 'Rebuild a damaged file', icon: Wrench, pro: true, run: () => navigate('/tools/repair') },
      ],
    },
  ];

  return (
    <section id="quick-tools" className="mt-20 scroll-mt-20">
      <div className="flex items-center justify-between gap-4 px-1">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">PDF tools</h2>
        <span className="h-px flex-1 bg-border" />
        <span className="font-display text-xl italic text-primary">Pick a flow</span>
      </div>
      <div className="mt-6 grid grid-cols-1 items-stretch gap-5 lg:auto-rows-fr lg:grid-cols-2">
        {sections.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: sectionIndex * 0.06, duration: 0.4 }}
            className={cn(
              'flex h-full w-full flex-col rounded-[1.75rem] border bg-foreground p-5 text-background shadow-[0_22px_55px_-36px_hsl(var(--foreground)/0.75)] dark:bg-card dark:text-foreground dark:shadow-none dark:ring-1 dark:ring-white/5',
              sections.length % 2 === 1 && sectionIndex === sections.length - 1 && 'lg:col-span-2'
            )}
          >
            <div className="mb-4 border-b border-background/10 pb-4 dark:border-white/10">
              <h3 className="text-base font-semibold">{section.title}</h3>
              <p className="mt-1 text-xs text-background/55 dark:text-muted-foreground">{section.description}</p>
            </div>
            <div className={cn(
              'grid flex-1 auto-rows-fr grid-cols-1 gap-2 sm:grid-cols-2',
              sections.length % 2 === 1 && sectionIndex === sections.length - 1 && 'lg:grid-cols-3'
            )}>
              {section.tools.map((tool, toolIndex) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={tool.run}
                  className={cn(
                    'group relative flex min-h-28 flex-col items-start rounded-2xl border border-background/10 bg-background p-4 text-left text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg dark:border-white/10 dark:hover:border-white/25 dark:hover:bg-white/[0.04] dark:hover:text-foreground dark:hover:shadow-none',
                    section.tools.length % 2 === 1 && toolIndex === section.tools.length - 1 && !(sections.length % 2 === 1 && sectionIndex === sections.length - 1) && 'sm:col-span-2'
                  )}
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-foreground text-background transition-colors group-hover:bg-background group-hover:text-primary dark:bg-muted dark:text-foreground">
                    <tool.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </span>
                  <span className="mt-3 text-sm font-semibold">{tool.label}</span>
                  <span className="mt-0.5 text-xs text-muted-foreground transition-colors group-hover:text-primary-foreground/75">{tool.desc}</span>
                  <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-primary opacity-0 transition-opacity group-hover:text-primary-foreground group-hover:opacity-100" />
                  {tool.pro && <span className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground group-hover:opacity-0">Pro</span>}
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
