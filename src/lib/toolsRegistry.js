import {
  Archive, BookMarked, Camera, Combine, Contrast, Crop, FileCheck2, FileCode2,
  FileImage, FileMinus2, FileOutput, FileSearch, FileSpreadsheet, Files,
  FileText, FileType2, FormInput, Grid2X2, GripVertical, Hash, Image,
  Layers, ListChecks, LockKeyhole, LockOpen, Maximize2, Minimize2,
  PaintBucket, PenLine, PencilLine, RotateCw, Scale, ScanText, Scissors,
  ShieldAlert, ShieldCheck, Stamp, Workflow, Wrench,
} from 'lucide-react';

export const TOOL_SECTIONS = [
  {
    id: 'edit',
    title: 'Edit & annotate',
    shortLabel: 'Edit',
    description: 'Add content, signatures and finishing details',
    accent: 'bg-primary/10 text-primary ring-primary/15 dark:bg-orange-500/15 dark:text-orange-400 dark:ring-orange-500/20',
    tools: [
      { id: 'edit-pdf', label: 'Edit PDF', desc: 'Text, images, shapes & drawing', icon: PencilLine, pick: '' },
      { id: 'sign', label: 'Sign', desc: 'Draw or upload a signature', icon: PenLine, pick: '?tool=signature' },
      { id: 'watermark', label: 'Watermark', desc: 'Stamp text or a logo', icon: Stamp, to: '/watermark' },
      { id: 'page-numbers', label: 'Page Numbers', desc: 'Number every page', icon: Hash, to: '/page-numbers' },
      { id: 'header-footer', label: 'Header & Footer', desc: 'Repeat text on every page', icon: FileOutput, to: '/tools/header-footer' },
      { id: 'bates', label: 'Bates Numbering', desc: 'Sequential legal & invoice IDs', icon: Hash, to: '/tools/bates' },
      { id: 'bookmarks', label: 'Bookmarks Editor', desc: 'Add or edit PDF outline links', icon: BookMarked, to: '/tools/bookmarks' },
      { id: 'redact-pdf', label: 'Redact PDF', desc: 'Remove sensitive information', icon: ShieldAlert, pick: '?tool=redact' },
      { id: 'fill-forms', label: 'Fill PDF Forms', desc: 'Complete existing form fields', icon: FormInput, to: '/tools/fill-forms' },
      { id: 'metadata', label: 'PDF Metadata', desc: 'Edit document properties', icon: FileSearch, to: '/tools/metadata' },
    ],
  },
  {
    id: 'organize',
    title: 'Organize pages',
    shortLabel: 'Organize',
    description: 'Combine, separate, resize and arrange pages',
    accent: 'bg-sky-500/10 text-sky-700 ring-sky-500/15 dark:text-sky-400',
    tools: [
      { id: 'merge', label: 'Merge', desc: 'Combine files into one', icon: Combine, to: '/merge' },
      { id: 'split', label: 'Split', desc: 'Separate pages or ranges', icon: Scissors, to: '/split' },
      { id: 'extract-pages', label: 'Extract Pages', desc: 'Save only selected pages', icon: Files, to: '/extract-pages' },
      { id: 'delete-pages', label: 'Delete Pages', desc: 'Remove unwanted pages', icon: FileMinus2, to: '/delete-pages' },
      { id: 'reorder-pages', label: 'Reorder Pages', desc: 'Arrange pages your way', icon: GripVertical, to: '/reorder-pages' },
      { id: 'rotate', label: 'Rotate', desc: 'Turn pages individually or all', icon: RotateCw, to: '/rotate' },
      { id: 'resize', label: 'Resize Pages', desc: 'Standardize to A4, Letter or Legal', icon: Maximize2, to: '/tools/resize' },
      { id: 'n-up', label: 'N-up Layout', desc: 'Put 2, 4 or 6 pages per sheet', icon: Grid2X2, to: '/tools/n-up' },
      { id: 'crop', label: 'Crop PDF', desc: 'Trim page margins', icon: Crop, to: '/tools/crop' },
      { id: 'background', label: 'Background', desc: 'Add color behind pages', icon: PaintBucket, to: '/tools/background' },
    ],
  },
  {
    id: 'convert',
    title: 'Convert',
    shortLabel: 'Convert',
    description: 'Move seamlessly between PDF and other formats',
    accent: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/15 dark:text-emerald-400',
    tools: [
      { id: 'images-to-pdf', label: 'Images to PDF', desc: 'Combine JPG and PNG files', icon: FileImage, to: '/images-to-pdf' },
      { id: 'markdown-to-pdf', label: 'Markdown to PDF', desc: 'Export styled notes & docs', icon: FileCode2, to: '/tools/markdown-to-pdf' },
      { id: 'pdf-to-image', label: 'PDF to Image', desc: 'Export pages as JPG or PNG', icon: Image, to: '/tools/pdf-to-image' },
      { id: 'pdf-to-text', label: 'PDF to Text', desc: 'Extract readable text', icon: FileText, to: '/tools/pdf-to-text' },
      { id: 'pdf-to-word', label: 'PDF to Word', desc: 'Create a Word-compatible file', icon: FileType2, to: '/tools/pdf-to-word' },
      { id: 'ocr', label: 'OCR', desc: 'Recognize multi-language text', icon: ScanText, to: '/tools/ocr' },
    ],
  },
  {
    id: 'optimize',
    title: 'Optimize & secure',
    shortLabel: 'Secure',
    description: 'Reduce file size, readability and access',
    accent: 'bg-amber-500/10 text-amber-700 ring-amber-500/15 dark:text-amber-400',
    tools: [
      { id: 'compress', label: 'Compress', desc: 'Shrink file size', icon: Minimize2, to: '/compress' },
      { id: 'protect', label: 'Protect PDF', desc: 'Secure a PDF with a password', icon: LockKeyhole, to: '/protect' },
      { id: 'unlock', label: 'Unlock PDF', desc: 'Remove known password protection', icon: LockOpen, to: '/tools/unlock' },
      { id: 'grayscale', label: 'Grayscale PDF', desc: 'Convert pages to black and white', icon: Layers, to: '/tools/grayscale' },
      { id: 'invert', label: 'Dark Mode PDF', desc: 'Invert colors for night reading', icon: Contrast, to: '/tools/invert' },
      { id: 'flatten', label: 'Flatten PDF', desc: 'Make form fields permanent', icon: FileCheck2, to: '/tools/flatten' },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced tools',
    shortLabel: 'Advanced',
    description: 'Local automation, sanitization and inspection',
    accent: 'bg-violet-500/10 text-violet-700 ring-violet-500/15 dark:text-violet-400',
    tools: [
      { id: 'batch', label: 'Batch Processing', desc: 'Process multiple PDFs together', icon: ListChecks, to: '/tools/batch' },
      { id: 'workflow', label: 'Workflow Builder', desc: 'Run a reusable cleanup sequence', icon: Workflow, to: '/tools/workflow' },
      { id: 'searchable-ocr', label: 'Searchable PDF OCR', desc: 'Add a searchable text layer', icon: ScanText, to: '/tools/searchable-ocr' },
      { id: 'scan-to-pdf', label: 'Scan to PDF', desc: 'Capture, deskew & enhance pages', icon: Camera, to: '/scan-to-pdf' },
      { id: 'pdf-to-csv', label: 'PDF to CSV', desc: 'Export text for spreadsheets', icon: FileSpreadsheet, to: '/tools/pdf-to-csv' },
      { id: 'sanitize', label: 'Privacy Sanitizer', desc: 'Remove identifying document data', icon: ShieldCheck, to: '/tools/sanitize' },
      { id: 'smart-redact', label: 'Search & Redact', desc: 'Find and cover searchable text', icon: ShieldAlert, to: '/tools/smart-redact' },
      { id: 'pdf-a', label: 'Archive-ready PDF', desc: 'Normalize PDF with a report', icon: Archive, to: '/tools/pdf-a' },
      { id: 'visual-diff', label: 'Visual PDF Diff', desc: 'Side-by-side pixel comparison', icon: Scale, to: '/tools/visual-diff' },
      { id: 'compare', label: 'Compare Text', desc: 'Find page-level text differences', icon: Scale, to: '/tools/compare' },
      { id: 'repair', label: 'Repair PDF', desc: 'Rebuild a damaged file', icon: Wrench, to: '/tools/repair' },
    ],
  },
];

export const ALL_TOOLS = TOOL_SECTIONS.flatMap((section) =>
  section.tools.map((tool) => ({ ...tool, sectionId: section.id, sectionTitle: section.title, accent: section.accent }))
);

const FAV_KEY = 'pdfflow_favorite_tools';
const RECENT_KEY = 'pdfflow_recent_tools';
const MAX_RECENTS = 6;

function readList(key) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
  window.dispatchEvent(new CustomEvent('pdfflow:prefs-changed'));
}

export function getFavoriteToolIds() {
  return readList(FAV_KEY);
}

export function toggleFavoriteTool(id) {
  const current = readList(FAV_KEY);
  const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  writeList(FAV_KEY, next);
  return next;
}

export function getRecentToolIds() {
  return readList(RECENT_KEY);
}

export function recordRecentTool(id) {
  const next = [id, ...readList(RECENT_KEY).filter((item) => item !== id)].slice(0, MAX_RECENTS);
  writeList(RECENT_KEY, next);
  return next;
}

export const OCR_LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'spa', label: 'Spanish' },
  { code: 'fra', label: 'French' },
  { code: 'deu', label: 'German' },
  { code: 'por', label: 'Portuguese' },
  { code: 'ita', label: 'Italian' },
  { code: 'ara', label: 'Arabic' },
  { code: 'hin', label: 'Hindi' },
  { code: 'tam', label: 'Tamil' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' },
  { code: 'jpn', label: 'Japanese' },
  { code: 'kor', label: 'Korean' },
];
