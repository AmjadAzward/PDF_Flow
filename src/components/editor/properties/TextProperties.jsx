import React, { useState } from 'react';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Italic, Underline } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FONT_OPTIONS } from '@/lib/pdf/fonts';
import SegmentButton from './SegmentButton';
import ColorField from './ColorField';

function FontSizeInput({ value, onChange }) {
  const [draft, setDraft] = useState(null);
  const apply = () => {
    const n = Number(draft);
    if (draft !== null && n >= 4 && n <= 400) onChange(n);
    setDraft(null);
  };
  return (
    <Input
      type="number"
      aria-label="Font size"
      value={draft ?? Math.round(value * 10) / 10}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={apply}
      onKeyDown={(e) => e.key === 'Enter' && apply()}
      className="h-9"
    />
  );
}

export default function TextProperties({ values, onChange, onCommit }) {
  return (
    <div className="space-y-4">
      {values.text !== undefined && (
        <div className="space-y-2">
          <label htmlFor="el-text" className="text-xs text-muted-foreground">Content</label>
          <Textarea id="el-text" rows={3} value={values.text} onChange={(e) => onChange({ text: e.target.value }, true)} onBlur={onCommit} className="resize-none text-sm" />
        </div>
      )}
      <div className="grid grid-cols-[1fr_72px] gap-2">
        <Select value={values.fontFamily} onValueChange={(v) => onChange({ fontFamily: v, sourceFontFamily: null })}>
          <SelectTrigger aria-label="Font family" className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            {FONT_OPTIONS.map((f) => (
              <SelectItem key={f.value} value={f.value}><span style={{ fontFamily: f.stack }}>{f.label}</span></SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FontSizeInput value={values.fontSize} onChange={(fontSize) => onChange({ fontSize })} />
      </div>
      <div className="space-y-2">
        <div className="flex gap-0.5 rounded-lg bg-muted p-0.5">
          <SegmentButton label="Bold" icon={Bold} active={values.bold} onClick={() => onChange({ bold: !values.bold, fontWeight: !values.bold ? 700 : 400 })} />
          <SegmentButton label="Italic" icon={Italic} active={values.italic} onClick={() => onChange({ italic: !values.italic })} />
          <SegmentButton label="Underline" icon={Underline} active={values.underline} onClick={() => onChange({ underline: !values.underline })} />
        </div>
        <div className="flex gap-0.5 rounded-lg bg-muted p-0.5">
          <SegmentButton label="Align left" icon={AlignLeft} active={(values.align || 'left') === 'left'} onClick={() => onChange({ align: 'left' })} />
          <SegmentButton label="Align center" icon={AlignCenter} active={values.align === 'center'} onClick={() => onChange({ align: 'center' })} />
          <SegmentButton label="Align right" icon={AlignRight} active={values.align === 'right'} onClick={() => onChange({ align: 'right' })} />
          <SegmentButton label="Justify" icon={AlignJustify} active={values.align === 'justify'} onClick={() => onChange({ align: 'justify' })} />
        </div>
      </div>
      <ColorField label="Color" value={values.color} onChange={(color, t) => onChange({ color }, t)} onCommit={onCommit} />
    </div>
  );
}
