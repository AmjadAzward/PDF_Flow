import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Camera, Crop, Download, ImagePlus, RefreshCw, RotateCw, Sparkles, Trash2 } from 'lucide-react';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import PDFUploader from '@/components/home/PDFUploader';
import ProcessingModal from '@/components/common/ProcessingModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/components/ui/use-toast';
import { detectDocumentCrop, scannedImagesToPdf } from '@/lib/pdf/scanToPdf';
import { downloadBytes } from '@/lib/pdf/utils';
import { uid } from '@/lib/pdf/utils';
import { cn } from '@/lib/utils';

const makePage = (file) => ({ id: uid(), file, url: URL.createObjectURL(file), rotation: 0, filter: 'original', brightness: 100, contrast: 100, crop: { top: 0, right: 0, bottom: 0, left: 0 } });
const filters = [['original', 'Original'], ['enhance', 'Auto enhance'], ['grayscale', 'Grayscale'], ['black-white', 'B&W']];
const cssFilter = (page) => `${page.filter === 'grayscale' || page.filter === 'black-white' ? 'grayscale(1) ' : ''}${page.filter === 'enhance' ? 'saturate(1.15) contrast(1.15) ' : ''}brightness(${page.brightness}%) contrast(${page.filter === 'black-white' ? page.contrast * 1.8 : page.contrast}%)`;

export default function ScanToPdf() {
  const [pages, setPages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState(null);
  const [progress, setProgress] = useState(null);
  const [watermark, setWatermark] = useState({ mode: 'none', text: 'PdfFlow', logo: null, opacity: 0.25 });
  const retakeRef = useRef(null);
  const pagesRef = useRef([]);
  const selected = pages.find((page) => page.id === selectedId) || pages[0];
  pagesRef.current = pages;
  useEffect(() => () => pagesRef.current.forEach((page) => URL.revokeObjectURL(page.url)), []);

  const add = (files) => {
    const added = Array.from(files).filter((file) => ['image/jpeg', 'image/png'].includes(file.type)).map(makePage);
    if (!added.length) return;
    setPages((current) => [...current, ...added]);
    setSelectedId((current) => current || added[0].id);
  };
  const update = (patch) => setPages((items) => items.map((page) => page.id === selected.id ? { ...page, ...patch } : page));
  const remove = (id) => setPages((items) => { const target = items.find((page) => page.id === id); if (target) URL.revokeObjectURL(target.url); const next = items.filter((page) => page.id !== id); if (id === selectedId) setSelectedId(next[0]?.id || null); return next; });
  const move = (index, delta) => setPages((items) => { const next = [...items]; const destination = index + delta; if (destination < 0 || destination >= next.length) return items; [next[index], next[destination]] = [next[destination], next[index]]; return next; });
  const autoCrop = async () => {
    setMessage('Detecting document edges…');
    try { update({ crop: await detectDocumentCrop(selected.file) }); }
    catch { toast({ variant: 'destructive', title: 'Could not detect document edges', description: 'Use the manual crop control instead.' }); }
    finally { setMessage(null); }
  };
  const create = async () => {
    setMessage('Creating scanned PDF…'); setProgress(0);
    try { const bytes = await scannedImagesToPdf(pages, watermark, (value) => setProgress(Math.round(value * 100))); downloadBytes(bytes, 'scanned-document.pdf'); }
    catch { toast({ variant: 'destructive', title: 'Could not create scanned PDF', description: 'Review the selected images and try again.' }); }
    finally { setMessage(null); setProgress(null); }
  };
  const uniformCrop = selected ? Math.round(selected.crop.top * 100) : 0;

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-5">
    <ToolPageHeader icon={Camera} title="Scan to PDF" description="Capture, clean up and combine document pages. Everything is processed privately in your browser." />
    {pages.length === 0 ? <PDFUploader multiple title="Scan document pages" subtitle="Use your camera or choose existing images" accept="image/jpeg,image/png,.jpg,.jpeg,.png" hint="JPG and PNG · multiple pages supported" icon={Camera} capture="environment" onFiles={add} className="mx-auto mt-10 max-w-2xl" /> : <div className="mt-10 grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)_18rem]">
      <aside className="rounded-2xl border bg-card p-3"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Pages ({pages.length})</h2><label className="cursor-pointer"><span className="sr-only">Add pages</span><input type="file" multiple accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={(event) => { add(event.target.files); event.target.value = ''; }} /><span className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm hover:border-primary hover:text-primary"><ImagePlus className="h-4 w-4" /> Add</span></label></div><ol className="max-h-[36rem] space-y-2 overflow-auto">{pages.map((page, index) => <li key={page.id} className={cn('flex items-center gap-2 rounded-xl border p-2', selected?.id === page.id && 'border-primary bg-primary/5')}><button type="button" onClick={() => setSelectedId(page.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left"><img src={page.url} alt="" className="h-14 w-11 rounded object-cover" /><span className="truncate text-sm">Page {index + 1}</span></button><div className="flex flex-col"><button aria-label={`Move page ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)} className="p-1 disabled:opacity-25"><ArrowUp className="h-3.5 w-3.5" /></button><button aria-label={`Move page ${index + 1} down`} disabled={index === pages.length - 1} onClick={() => move(index, 1)} className="p-1 disabled:opacity-25"><ArrowDown className="h-3.5 w-3.5" /></button></div><button aria-label={`Delete page ${index + 1}`} onClick={() => remove(page.id)} className="p-1 text-destructive"><Trash2 className="h-4 w-4" /></button></li>)}</ol></aside>
      <section className="min-w-0 rounded-2xl border bg-canvas p-3 sm:p-5"><div className="flex min-h-[26rem] items-center justify-center overflow-hidden rounded-xl bg-black/10"><div className="overflow-hidden" style={{ width: `${100 - (selected.crop.left + selected.crop.right) * 100}%`, height: `${100 - (selected.crop.top + selected.crop.bottom) * 100}%` }}><img src={selected.url} alt="Selected scanned page preview" className="max-h-[34rem] w-full object-contain transition" style={{ filter: cssFilter(selected), transform: `rotate(${selected.rotation}deg)` }} /></div></div><div className="mt-4 flex flex-wrap justify-center gap-2"><Button variant="outline" onClick={() => update({ rotation: (selected.rotation + 90) % 360 })}><RotateCw className="h-4 w-4" /> Rotate</Button><Button variant="outline" onClick={autoCrop}><Crop className="h-4 w-4" /> Detect edges</Button><Button variant="outline" onClick={() => retakeRef.current?.click()}><RefreshCw className="h-4 w-4" /> Retake</Button><input ref={retakeRef} type="file" accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) { URL.revokeObjectURL(selected.url); update({ file, url: URL.createObjectURL(file) }); } event.target.value = ''; }} /></div></section>
      <aside className="space-y-5 rounded-2xl border bg-card p-4"><div><h2 className="font-semibold">Enhance page</h2><div className="mt-3 grid grid-cols-2 gap-2">{filters.map(([value, label]) => <button key={value} type="button" onClick={() => update({ filter: value })} className={cn('rounded-lg border px-2 py-2 text-xs', selected.filter === value && 'border-primary bg-primary/10 text-primary')}>{label}</button>)}</div></div><label className="block space-y-2 text-sm">Brightness <span className="float-right tabular-nums text-muted-foreground">{selected.brightness}%</span><Slider min={60} max={140} step={1} value={[selected.brightness]} onValueChange={([brightness]) => update({ brightness })} /></label><label className="block space-y-2 text-sm">Contrast <span className="float-right tabular-nums text-muted-foreground">{selected.contrast}%</span><Slider min={60} max={140} step={1} value={[selected.contrast]} onValueChange={([contrast]) => update({ contrast })} /></label><label className="block space-y-2 text-sm">Crop edges <span className="float-right tabular-nums text-muted-foreground">{uniformCrop}%</span><Slider min={0} max={18} step={1} value={[uniformCrop]} onValueChange={([value]) => update({ crop: { top: value / 100, right: value / 100, bottom: value / 100, left: value / 100 } })} /></label><div className="border-t pt-4"><h2 className="font-semibold">Watermark</h2><div className="mt-3 grid grid-cols-3 gap-1">{[['none', 'None'], ['text', 'Text'], ['logo', 'Logo']].map(([value, label]) => <button key={value} onClick={() => setWatermark({ ...watermark, mode: value })} className={cn('rounded-lg border px-2 py-2 text-xs', watermark.mode === value && 'border-primary bg-primary/10 text-primary')}>{label}</button>)}</div>{watermark.mode === 'text' && <Input className="mt-3" maxLength={60} value={watermark.text} onChange={(event) => setWatermark({ ...watermark, text: event.target.value })} placeholder="Watermark text" />}{watermark.mode === 'logo' && <Input className="mt-3" type="file" accept="image/png,image/jpeg" onChange={(event) => setWatermark({ ...watermark, logo: event.target.files?.[0] || null })} />}{watermark.mode !== 'none' && <label className="mt-3 block space-y-2 text-sm">Opacity <Slider min={10} max={70} value={[Math.round(watermark.opacity * 100)]} onValueChange={([value]) => setWatermark({ ...watermark, opacity: value / 100 })} /></label>}</div></aside>
      <div className="lg:col-span-3"><Button onClick={create} className="h-12 w-full rounded-xl text-base"><Download className="h-5 w-5" /> Create PDF {watermark.mode === 'none' ? 'without watermark' : 'with watermark'}</Button><p className="mt-2 text-center text-xs text-muted-foreground"><Sparkles className="mr-1 inline h-3.5 w-3.5" /> Images are processed locally and are never uploaded.</p></div>
    </div>}
  </main><ProcessingModal message={message} progress={progress} /></div>;
}
