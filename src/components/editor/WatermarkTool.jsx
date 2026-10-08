import React, { useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ColorField from './properties/ColorField';
import SliderField from './properties/SliderField';

export default function WatermarkTool({ open, onOpenChange, onSave }) {
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(48);
  const [color, setColor] = useState('#111827');
  const [opacity, setOpacity] = useState(0.15);
  const [rotation, setRotation] = useState(45);

  const apply = () => {
    if (!text.trim()) return;
    onSave({ text: text.trim(), fontSize, color, opacity, rotation });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add watermark</DialogTitle>
          <DialogDescription>Places the same watermark on every page. Move or restyle it afterwards with the Select tool.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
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
        <DialogFooter>
          <Button onClick={apply} disabled={!text.trim()}>Add to all pages</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}