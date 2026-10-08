import React, { useState } from 'react';
import { FileText, Stamp, Download, RefreshCw, Type, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/components/ui/use-toast';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PrivacyNote from '@/components/common/PrivacyNote';
import ProcessingModal from '@/components/common/ProcessingModal';
import PDFUploader from '@/components/home/PDFUploader';
import { openPdfFile, friendlyError } from '@/lib/pdf/openPdfFile';
import { watermarkPdf } from '@/lib/pdf/watermarkPdf';
import { formatBytes, sanitizeFileName, downloadBytes } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const POSITIONS = [
  { id: 'center', label: 'Center' },
  { id: 'tile', label: 'Tiled' },
  { id: 'top-left', label: 'Top left' },
  { id: 'top-right', label: 'Top right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-right', label: 'Bottom right' },
];

const TYPES = [
  { id: 'text', label: 'Text', icon: Type },
  { id: 'image', label: 'Logo', icon: ImageIcon },
];

const SWATCHES = ['#9ca3af', '#dc2626', '#1d4ed8', '#059669', '#000000'];

export default function Watermark() {
  const [file, setFile] = useState(null);
  const [type, setType] = useState('text');
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState('#9ca3af');
  const [opacity, setOpacity] = useState(30);
  const [rotation, setRotation] = useState(45);
  const [position, setPosition] = useState('center');
  const [logo, setLogo] = useState(null);
  const [imageScale, setImageScale] = useState(30);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);

  const load = async ([f]) => {
    setMessage('Opening PDF…');
    try { setFile(await openPdfFile(f)); setResult(null); }
    catch (e) { toast({ variant: 'destructive', title: 'Couldn’t open file', description: friendlyError(e) }); }
    finally { setMessage(null); }
  };

  const onLogo = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/image\/(png|jpe?g)/i.test(f.type)) {
      toast({ variant: 'destructive', title: 'Unsupported image', description: 'Use a PNG or JPG logo.' });
      return;
    }
    const buf = await f.arrayBuffer();
    setLogo({ bytes: new Uint8Array(buf), type: f.type.includes('png') ? 'png' : 'jpg', name: f.name });
  };

  const apply = async () => {
    if (type === 'image' && !logo) {
      toast({ variant: 'destructive', title: 'Add a logo first' });
      return;
    }
    setMessage('Adding watermark…');
    setProgress(0);
    try {
      const bytes = await watermarkPdf(file.bytes, {
        type,
        text,
        fontSize,
        color,
        opacity: opacity / 100,
        rotation,
        position,
        imageBytes: logo?.bytes,
        imageType: logo?.type,
        imageScale: imageScale / 100,
      }, (p) => setProgress(Math.round(p * 100)));
      setResult({ bytes });
    } catch {
      toast({ variant: 'destructive', title: 'Failed to add watermark.', description: 'Please try again.' });
    } finally { setMessage(null); setProgress(null); }
  };

  const reset = () => { setFile(null); setResult(null); setLogo(null); setProgress(null); };
  const baseName = file ? sanitizeFileName(file.name) : 'document';

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-14">
        <ToolPageHeader icon={Stamp} title="Watermark PDF" description="Stamp text or a logo across every page of your document. Processed locally — your file never leaves your device." />
        {!file ? (
          <PDFUploader title="Drop a PDF here" subtitle="or click to browse your files" onFiles={load} className="mt-10" />
        ) : (
          <div className="mt-10 space-y-6">
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{file.pageCount} pages · {formatBytes(file.size)}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>Change</Button>
            </div>

            {!result && (
              <>
                <div className="grid grid-cols-2 gap-2 rounded-2xl border bg-card p-1">
                  {TYPES.map((t) => (
                    <button key={t.id} type="button" onClick={() => setType(t.id)}
                      className={cn('flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-colors',
                        type === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                      <t.icon className="h-4 w-4" />
                      {t.label}
                    </button>
                  ))}
                </div>

                {type === 'text' ? (
                  <div className="space-y-5 rounded-2xl border bg-card p-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="wm-text">Watermark text</Label>
                      <Input id="wm-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="CONFIDENTIAL" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Color</Label>
                      <div className="flex items-center gap-2">
                        {SWATCHES.map((c) => (
                          <button key={c} type="button" onClick={() => setColor(c)}
                            className={cn('h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-card transition-all', color === c ? 'ring-primary' : 'ring-transparent')}
                            style={{ backgroundColor: c }} aria-label={c} />
                        ))}
                        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0" />
                      </div>
                    </div>
                    <SliderField label="Font size" value={fontSize} min={12} max={120} suffix="px" onChange={setFontSize} />
                    <SliderField label="Opacity" value={opacity} min={5} max={100} suffix="%" onChange={setOpacity} />
                    <SliderField label="Rotation" value={rotation} min={0} max={90} suffix="°" onChange={setRotation} />
                  </div>
                ) : (
                  <div className="space-y-5 rounded-2xl border bg-card p-5">
                    <div className="space-y-1.5">
                      <Label>Logo</Label>
                      {logo ? (
                        <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
                          <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-muted-foreground"><ImageIcon className="h-5 w-5" /></span>
                          <span className="min-w-0 flex-1 truncate text-sm">{logo.name}</span>
                          <Button variant="ghost" size="sm" onClick={() => setLogo(null)}>Remove</Button>
                        </div>
                      ) : (
                        <Button variant="outline" className="w-full" onClick={() => document.getElementById('wm-logo').click()}>
                          <ImageIcon className="h-4 w-4" /> Upload PNG or JPG
                        </Button>
                      )}
                      <input id="wm-logo" type="file" accept="image/png,image/jpeg" className="hidden" onChange={onLogo} />
                    </div>
                    <SliderField label="Logo size" value={imageScale} min={10} max={80} suffix="% width" onChange={setImageScale} />
                    <SliderField label="Opacity" value={opacity} min={5} max={100} suffix="%" onChange={setOpacity} />
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label>Position</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {POSITIONS.map((p) => (
                      <button key={p.id} type="button" disabled={type === 'image' && p.id === 'tile'}
                        onClick={() => setPosition(p.id)}
                        className={cn('rounded-xl border px-2 py-2 text-xs font-medium transition-all disabled:opacity-40',
                          position === p.id ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/40')}>
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button onClick={apply} className="h-11 w-full rounded-xl" disabled={!!message || (type === 'text' && !text.trim())}>
                  <Stamp className="h-4 w-4" /> Add watermark
                </Button>
              </>
            )}

            {result && (
              <div className="space-y-4 rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Stamp className="h-5 w-5" /></span>
                  <div className="text-sm">
                    <p className="font-medium">Watermark added</p>
                    <p className="text-xs text-muted-foreground">Your watermarked PDF is ready to download.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button className="h-11 flex-1 rounded-xl" onClick={() => downloadBytes(result.bytes, `${baseName}-watermarked.pdf`)}>
                    <Download className="h-4 w-4" /> Download
                  </Button>
                  <Button variant="outline" className="h-11 rounded-xl" onClick={reset}>
                    <RefreshCw className="h-4 w-4" /> Start over
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
        <PrivacyNote className="mx-auto mt-12 max-w-md justify-center text-center" />
      </main>
      <ProcessingModal message={message} progress={progress} />
    </div>
  );
}

function SliderField({ label, value, min, max, suffix, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs tabular-nums text-muted-foreground">{value}{suffix}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={1} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}