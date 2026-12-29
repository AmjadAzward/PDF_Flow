import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { privateMode } from '@/lib/pdf/documentStore';
import { deleteWatermarkPreset, listWatermarkPresets, saveWatermarkPreset } from '@/lib/presetsStore';
import ColorField from './properties/ColorField';
import SliderField from './properties/SliderField';

export default function WatermarkTool({ open, onOpenChange, onSave }) {
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState('#111827');
  const [opacity, setOpacity] = useState(0.15);
  const [rotation, setRotation] = useState(45);
  const [presets, setPresets] = useState([]);
  const isPrivate = privateMode();

  useEffect(() => {
    if (!open) return;
    listWatermarkPresets().then(setPresets).catch(() => setPresets([]));
  }, [open]);

  const apply = () => {
    if (!text.trim()) return;
    onSave({ text: text.trim(), fontSize, color, opacity, rotation });
  };

  const savePreset = async () => {
    if (!text.trim() || isPrivate) return;
    try {
      const created = await saveWatermarkPreset({ text: text.trim(), fontSize, color, opacity, rotation });
      setPresets((cur) => [created, ...cur]);
    } catch {
      // Ignore storage error.
    }
  };

  const removePreset = async (id) => {
    await deleteWatermarkPreset(id);
    setPresets((cur) => cur.filter((p) => p.id !== id));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add watermark</DialogTitle>
          <DialogDescription>Places the same watermark on every page. Move or restyle it afterwards with the Select tool.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!isPrivate && presets.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Saved presets</p>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <span key={p.id} className="inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2.5 py-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setText(p.text);
                        setFontSize(p.fontSize);
                        setColor(p.color);
                        setOpacity(p.opacity);
                        setRotation(p.rotation);
                      }}
                      className="font-medium hover:text-primary"
                    >
                      {p.text}
                    </button>
                    <button type="button" aria-label={`Delete preset ${p.text}`} onClick={() => removePreset(p.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="wm-text">Watermark text</Label>
            <Input id="wm-text" placeholder="CONFIDENTIAL" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wm-size">Font size</Label>
            <Input
              id="wm-size"
              type="number"
              min={8}
              max={200}
              value={fontSize}
              onChange={(e) => setFontSize(Math.min(200, Math.max(8, Number(e.target.value) || 8)))}
            />
          </div>
          <SliderField label="Opacity" value={Math.round(opacity * 100)} min={5} max={100} format={(v) => `${v}%`} onChange={(v) => setOpacity(v / 100)} />
          <SliderField label="Rotation" value={rotation} min={-180} max={180} format={(v) => `${v}°`} onChange={setRotation} />
          <ColorField label="Color" value={color} onChange={(c) => setColor(c)} />
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {!isPrivate && (
            <Button type="button" variant="outline" onClick={savePreset} disabled={!text.trim()}>
              <BookmarkPlus className="h-4 w-4" /> Save preset
            </Button>
          )}
          <Button onClick={apply} disabled={!text.trim()}>Add to all pages</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}