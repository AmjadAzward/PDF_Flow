import React, { useRef, useState } from 'react';
import { Download, FileCode2, Upload } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import { exportMarkdownToPdf } from '@/lib/pdf/markdownPdf';
import { downloadBytes, sanitizeFileName } from '@/lib/pdf/utils';

const SAMPLE = `# Project Summary

Write or upload **Markdown** notes and export a clean, styled PDF completely in your browser.

## Highlights

- Zero uploads — everything runs locally
- Supports headings, lists, blockquotes, code blocks, and tables
- Choose A4, Letter, or Legal page size

> Good documentation saves hours of back-and-forth.

## Schedule

| Milestone | Owner | Status |
| --- | --- | --- |
| Design | Team | Complete |
| Launch | Release | Ready |

\`\`\`js
console.log("Exported with PDF Flow");
\`\`\`
`;

export default function MarkdownToPdf() {
  const [title, setTitle] = useState('');
  const [markdown, setMarkdown] = useState(SAMPLE);
  const [pageSize, setPageSize] = useState('a4');
  const fileRef = useRef(null);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setMarkdown(await file.text());
    if (!title) setTitle(file.name.replace(/\.(md|markdown|txt)$/i, ''));
  };

  const download = () => {
    const bytes = exportMarkdownToPdf(markdown, { pageSize, title });
    downloadBytes(bytes, `${sanitizeFileName(title || 'markdown-document')}.pdf`);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-12">
        <ToolPageHeader
          icon={FileCode2}
          title="Markdown to PDF"
          description="Write notes or upload a .md file, preview the layout live, and export a crisp PDF locally."
        />

        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
          <Input
            placeholder="Optional document title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="h-10 min-w-[14rem] flex-1"
          />
          <Select value={pageSize} onValueChange={setPageSize}>
            <SelectTrigger className="h-10 w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="a4">A4</SelectItem>
              <SelectItem value="letter">Letter</SelectItem>
              <SelectItem value="legal">Legal</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Import .md
          </Button>
          <Button className="h-10" onClick={download} disabled={!markdown.trim()}>
            <Download className="h-4 w-4" /> Export PDF
          </Button>
          <input ref={fileRef} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" className="hidden" onChange={handleUpload} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col rounded-2xl border bg-card p-4">
            <label htmlFor="markdown-input" className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Markdown source
            </label>
            <textarea
              id="markdown-input"
              value={markdown}
              onChange={(event) => setMarkdown(event.target.value)}
              spellCheck={false}
              className="min-h-[30rem] flex-1 resize-y rounded-xl border bg-background p-4 font-mono text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="rounded-2xl border bg-card p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live preview</p>
            <article className="min-h-[30rem] space-y-3 rounded-xl border bg-white p-6 text-sm leading-relaxed text-zinc-800 shadow-inner [&_blockquote]:border-l-4 [&_blockquote]:border-[#ca3e1c] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-zinc-600 [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:border-b [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:pt-2 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-100 [&_pre]:p-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-2.5 [&_td]:py-1.5 [&_th]:border [&_th]:bg-zinc-100 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5">
              {title.trim() && (
                <h1 className="!border-b-0 !pb-0">{title.trim()}</h1>
              )}
              <ReactMarkdown>{markdown}</ReactMarkdown>
            </article>
          </div>
        </div>
      </main>
    </div>
  );
}
