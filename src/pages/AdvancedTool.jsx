import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Archive, Contrast, Crop, Download, FileCheck2, FileOutput, FileSearch,
  FileSpreadsheet, FileText, FileType2, FormInput, Grid2X2, Hash, Image,
  Layers, ListChecks, LockOpen, Maximize2, PaintBucket, ScanText, Scale,
  ShieldCheck, Workflow, Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import PageNotFound from '@/lib/PageNotFound';
import { runAdvancedTool } from '@/lib/pdf/advancedTools';
import { OCR_LANGUAGES } from '@/lib/toolsRegistry';
import { downloadBytes } from '@/lib/pdf/utils';

const definitions = {
  'pdf-to-image': { title: 'PDF to Image', description: 'Convert every PDF page into a JPG or PNG image.', icon: Image, option: 'format' },
  unlock: { title: 'Unlock PDF', description: 'Remove opening protection using the document password.', icon: LockOpen, option: 'password' },
  crop: { title: 'Crop PDF', description: 'Trim an equal margin from every edge of every page.', icon: Crop, option: 'margin' },
  resize: { title: 'Resize Pages', description: 'Standardize mixed page sizes to uniform A4, Letter, or Legal sheets.', icon: Maximize2, option: 'resize' },
  'n-up': { title: 'N-up Layout', description: 'Combine 2, 4, or 6 pages onto a single handout sheet for easy printing.', icon: Grid2X2, option: 'n-up' },
  bates: { title: 'Bates Numbering', description: 'Apply sequential legal or invoice IDs across one or multiple PDFs.', icon: Hash, multiple: true, batch: true, option: 'bates' },
  invert: { title: 'Dark Mode PDF', description: 'Invert page colors for comfortable night reading on screens.', icon: Contrast },
  metadata: { title: 'PDF Metadata', description: 'Update the document title, author, subject and keywords.', icon: FileSearch, option: 'metadata' },
  'header-footer': { title: 'Header & Footer', description: 'Add repeating text or page numbers to every page.', icon: FileOutput, option: 'header' },
  background: { title: 'PDF Background', description: 'Place a background color behind every page.', icon: PaintBucket, option: 'color' },
  ocr: { title: 'OCR & Text Recognition', description: 'Extract recognizable text in multiple languages into a text file.', icon: ScanText, option: 'language' },
  compare: { title: 'Compare Text', description: 'Compare the extracted text of two PDF documents page by page.', icon: Scale, multiple: true },
  repair: { title: 'Repair PDF', description: 'Rebuild the PDF structure and download a clean copy.', icon: Wrench },
  'pdf-to-text': { title: 'PDF to Text', description: 'Extract readable document text into a plain text file.', icon: FileText },
  'pdf-to-word': { title: 'PDF to Word', description: 'Export readable document text as a Word-compatible file.', icon: FileType2 },
  grayscale: { title: 'Grayscale PDF', description: 'Convert all pages to black and white.', icon: Layers },
  flatten: { title: 'Flatten PDF', description: 'Make form-field appearances permanent and non-editable.', icon: FileCheck2 },
  'fill-forms': { title: 'Fill PDF Forms', description: 'Fill empty text fields with a value and export the PDF.', icon: FormInput, option: 'value' },
  'searchable-ocr': { title: 'Searchable PDF OCR', description: 'Recognize scanned text and add a searchable text layer locally.', icon: ScanText, option: 'language' },
  'pdf-to-csv': { title: 'PDF to CSV', description: 'Extract readable page text into a spreadsheet-friendly CSV file.', icon: FileSpreadsheet },
  'pdf-a': { title: 'Archive-ready PDF', description: 'Normalize metadata and produce an archive compatibility report.', icon: Archive },
  sanitize: { title: 'Privacy Sanitizer', description: 'Remove metadata, attachments, comments and scripts, and flatten form fields.', icon: ShieldCheck },
  'smart-redact': { title: 'Search & Redact', description: 'Cover searchable text and export image-only pages. Scans and unusual layouts can be missed. Review every page before sharing.', icon: FileSearch, option: 'term' },
  batch: { title: 'Batch Processing', description: 'Sanitize, flatten or repair multiple PDFs and download one ZIP.', icon: ListChecks, multiple: true, batch: true, option: 'batch' },
  workflow: { title: 'Workflow Builder', description: 'Run a reusable local clean-up workflow across multiple PDFs.', icon: Workflow, multiple: true, batch: true, option: 'workflow' },
};

const defaultOptions = {
  format: 'png',
  position: 'footer',
  color: '#f5f1e8',
  margin: '20',
  language: 'eng',
  size: 'a4',
  fit: 'contain',
  orientation: 'auto',
  perSheet: '2',
  border: true,
  prefix: 'EXH-',
  start: '1',
  digits: '4',
};

export default function AdvancedTool() {
  const { toolId } = useParams();
  const tool = definitions[toolId];
  const [files, setFiles] = useState([]);
  const [options, setOptions] = useState(defaultOptions);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    controllerRef.current?.abort();
    setFiles([]);
    setOptions(defaultOptions);
    setMessage(null);
    setProgress(null);
  }, [toolId]);

  if (!tool) return <PageNotFound />;

  const set = (key) => (event) => setOptions((current) => ({ ...current, [key]: event.target.value }));
  const setVal = (key) => (value) => setOptions((current) => ({ ...current, [key]: value }));

  const run = async () => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setMessage(`Processing ${tool.title}…`);
    setProgress(0);
    try {
      const result = await runAdvancedTool(toolId, files, options, {
        onProgress: setProgress,
        signal: controller.signal,
      });
      downloadBytes(result.data, result.name, result.mime);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast({ variant: 'destructive', title: 'Couldn’t process PDF', description: error?.message || 'Please check the file and try again.' });
      }
    } finally {
      controllerRef.current = null;
      setMessage(null);
      setProgress(null);
    }
  };

  const enoughFiles = tool.batch ? files.length >= 1 : tool.multiple ? files.length >= 2 : files.length >= 1;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={tool.icon} title={tool.title} description={tool.description} />
        <PDFUploader
          multiple={tool.multiple}
          title={tool.batch ? 'Drop PDFs here' : tool.multiple ? 'Drop two PDFs here' : 'Drop a PDF here'}
          subtitle={tool.batch ? 'or select multiple PDF files' : tool.multiple ? 'or select two files to compare' : 'or click to browse your files'}
          onFiles={(picked) => setFiles(tool.batch ? picked : tool.multiple ? picked.slice(0, 2) : picked.slice(0, 1))}
          className="mt-10"
        />
        {files.length > 0 && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border bg-card p-4 text-sm">
              {files.map((file, index) => <p key={`${file.name}-${file.size}-${index}`} className="truncate">{file.name}</p>)}
            </div>

            {tool.option === 'format' && (
              <Select value={options.format} onValueChange={setVal('format')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG images</SelectItem>
                  <SelectItem value="jpg">JPG images</SelectItem>
                </SelectContent>
              </Select>
            )}

            {tool.option === 'language' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">OCR language</label>
                <Select value={options.language} onValueChange={setVal('language')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {OCR_LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>{lang.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {tool.option === 'resize' && (
              <div className="grid gap-3 sm:grid-cols-3">
                <Select value={options.size} onValueChange={setVal('size')}>
                  <SelectTrigger><SelectValue placeholder="Page size" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4</SelectItem>
                    <SelectItem value="letter">US Letter</SelectItem>
                    <SelectItem value="legal">US Legal</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={options.orientation} onValueChange={setVal('orientation')}>
                  <SelectTrigger><SelectValue placeholder="Orientation" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto (match page)</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={options.fit} onValueChange={setVal('fit')}>
                  <SelectTrigger><SelectValue placeholder="Scaling" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contain">Fit inside page</SelectItem>
                    <SelectItem value="cover">Fill page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {tool.option === 'n-up' && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select value={options.perSheet} onValueChange={setVal('perSheet')}>
                    <SelectTrigger><SelectValue placeholder="Pages per sheet" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 pages per sheet</SelectItem>
                      <SelectItem value="4">4 pages per sheet</SelectItem>
                      <SelectItem value="6">6 pages per sheet</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={options.orientation} onValueChange={setVal('orientation')}>
                    <SelectTrigger><SelectValue placeholder="Orientation" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto orientation</SelectItem>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className="flex items-center gap-2 rounded-xl border bg-card px-3.5 py-2.5 text-sm">
                  <input type="checkbox" checked={options.border !== false} onChange={(e) => setVal('border')(e.target.checked)} className="h-4 w-4 accent-primary" />
                  Draw subtle border around each page
                </label>
              </div>
            )}

            {tool.option === 'bates' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Input placeholder="Prefix (e.g. EXH-)" value={options.prefix} onChange={set('prefix')} />
                <Input type="number" min="0" placeholder="Starting number" value={options.start} onChange={set('start')} />
                <Input type="number" min="1" max="10" placeholder="Digits (e.g. 4)" value={options.digits} onChange={set('digits')} />
                <Select value={options.position === 'footer' ? 'bottom-right' : options.position} onValueChange={setVal('position')}>
                  <SelectTrigger><SelectValue placeholder="Position" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bottom-right">Bottom right</SelectItem>
                    <SelectItem value="bottom-left">Bottom left</SelectItem>
                    <SelectItem value="bottom-center">Bottom center</SelectItem>
                    <SelectItem value="top-right">Top right</SelectItem>
                    <SelectItem value="top-left">Top left</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {tool.option === 'password' && <Input type="password" placeholder="Current PDF password" value={options.password || ''} onChange={set('password')} />}
            {tool.option === 'margin' && <Input type="number" min="0" placeholder="Margin in points" value={options.margin} onChange={set('margin')} />}
            {tool.option === 'metadata' && <div className="grid gap-3 sm:grid-cols-2"><Input placeholder="Title" value={options.title || ''} onChange={set('title')} /><Input placeholder="Author" value={options.author || ''} onChange={set('author')} /><Input placeholder="Subject" value={options.subject || ''} onChange={set('subject')} /><Input placeholder="Keywords, separated by commas" value={options.keywords || ''} onChange={set('keywords')} /></div>}
            {tool.option === 'header' && <div className="grid gap-3 sm:grid-cols-[1fr_10rem]"><Input placeholder="Text — use {page} for page number" value={options.text || ''} onChange={set('text')} /><Select value={options.position} onValueChange={setVal('position')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="header">Header</SelectItem><SelectItem value="footer">Footer</SelectItem></SelectContent></Select></div>}
            {tool.option === 'color' && <Input type="color" value={options.color} onChange={set('color')} className="h-12" />}
            {tool.option === 'value' && <Input placeholder="Value for empty text fields" value={options.value || ''} onChange={set('value')} />}
            {tool.option === 'term' && <Input placeholder="Text to redact (case-insensitive)" value={options.term || ''} onChange={set('term')} />}
            {tool.option === 'batch' && <Select value={options.operation || 'sanitize'} onValueChange={setVal('operation')}><SelectTrigger><SelectValue placeholder="Choose an operation" /></SelectTrigger><SelectContent><SelectItem value="sanitize">Remove metadata and flatten forms</SelectItem><SelectItem value="flatten">Flatten forms</SelectItem><SelectItem value="repair">Rebuild PDF structure</SelectItem></SelectContent></Select>}
            {tool.option === 'workflow' && <div className="grid gap-3 sm:grid-cols-3">{[['sanitize', 'Remove metadata'], ['flatten', 'Flatten forms'], ['repair', 'Rebuild structure']].map(([key, label]) => <label key={key} className="flex items-center gap-2 rounded-xl border p-3 text-sm"><input type="checkbox" checked={options[key] !== false} onChange={(event) => setVal(key)(event.target.checked)} />{label}</label>)}</div>}

            <Button onClick={run} disabled={Boolean(message) || !enoughFiles || (tool.option === 'password' && !options.password) || (tool.option === 'term' && !options.term?.trim())} className="h-11 w-full rounded-xl">
              <Download className="h-4 w-4" /> Process and download
            </Button>
          </div>
        )}
      </main>
      <ProcessingModal message={message} progress={progress} onCancel={message ? () => controllerRef.current?.abort() : undefined} />
    </div>
  );
}
