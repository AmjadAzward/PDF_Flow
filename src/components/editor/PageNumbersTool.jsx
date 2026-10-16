import React, { useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ColorField from './properties/ColorField';

const POSITIONS = [
  { value: 'bottom-center', label: 'Bottom center' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'top-center', label: 'Top center' },
  { value: 'top-right', label: 'Top right' },
  { value: 'top-left', label: 'Top left' },
];

export default function PageNumbersTool({ open, onOpenChange, onSave }) {
  const [position, setPosition] = useState('bottom-center');
  const [start, setStart] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [color, setColor] = useState('#111827');
  const [skipFirst, setSkipFirst] = useState(false);
  const [saving, setSaving] = useState(false);

  const apply = async () => {
    setSaving(true);
    try { await onSave({ position, start: Math.max(0, Math.floor(start) || 0), fontSize, color, skipFirst }); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add page numbers</DialogTitle>
          <DialogDescription>Numbers every page in the document, starting at the number you choose.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pn-position">Position</Label>
            <Select value={position} onValueChange={setPosition}>
              <SelectTrigger id="pn-position" className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {POSITIONS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="pn-start">Start at</Label>
              <Input id="pn-start" type="number" min={0} value={start} onChange={(e) => setStart(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pn-size">Font size</Label>
              <Input
                id="pn-size"
                type="number"
                min={6}
                max={72}
                value={fontSize}
                onChange={(e) => setFontSize(Math.min(72, Math.max(6, Number(e.target.value) || 6)))}
              />
            </div>
          </div>
          <ColorField label="Color" value={color} onChange={(c) => setColor(c)} />
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-3">
            <Checkbox checked={skipFirst} onCheckedChange={(checked) => setSkipFirst(checked === true)} className="mt-0.5" />
            <span><span className="block text-sm font-medium">Skip first page</span><span className="block text-xs text-muted-foreground">Begin numbering on document page 2.</span></span>
          </label>
          <p className="text-xs text-muted-foreground">Pages that already have a number in the selected position will be skipped automatically.</p>
        </div>
        <DialogFooter>
          <Button onClick={apply} disabled={saving}>{saving ? 'Checking pages…' : skipFirst ? 'Add from page 2' : 'Add page numbers'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
