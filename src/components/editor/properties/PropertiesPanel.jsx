import React from 'react';
import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal,
  AlignEndVertical, AlignStartHorizontal, AlignStartVertical, Copy, Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { normDeg } from '@/lib/pdf/geometry';
import { getPageAlignmentPatch } from '../FloatingAlignBar';
import TextProperties from './TextProperties';
import ShapeProperties from './ShapeProperties';
import DrawProperties from './DrawProperties';
import HighlightProperties from './HighlightProperties';
import RedactProperties from './RedactProperties';
import SegmentButton from './SegmentButton';
import SliderField from './SliderField';
import PanelEmptyState from './PanelEmptyState';

const PANELS = { text: TextProperties, shape: ShapeProperties, draw: DrawProperties, highlight: HighlightProperties, redact: RedactProperties };
const TITLES = { text: 'Text', image: 'Image', signature: 'Signature', draw: 'Drawing', highlight: 'Highlight', shape: 'Shape', redact: 'Redact' };

export default function PropertiesPanel({ editor }) {
  const { selectedElement: el, tool, toolSettings, setToolSettings, actions, currentPage, currentIndex, pages } = editor;
  const toolDefaults = !el ? toolSettings[tool] : null;
  if (!el && !toolDefaults) return <PanelEmptyState page={currentPage} index={currentIndex} total={pages.length} />;

  const values = el || toolDefaults;
  const type = el?.redaction ? 'redact' : el ? el.type : tool;
  const Panel = PANELS[type];
  const onChange = el
    ? (patch, transient) => actions.update(el.id, patch, { transient })
    : (patch) => setToolSettings((s) => ({ ...s, [tool]: { ...s[tool], ...patch } }));
  const onCommit = el ? actions.commit : undefined;
  const alignOnPage = (mode) => {
    const patch = getPageAlignmentPatch(el, currentPage, mode);
    if (patch) actions.update(el.id, patch);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-5 py-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {el ? 'Selected' : 'Tool settings'}
        </p>
        <h2 className="mt-0.5 text-sm font-semibold">{TITLES[type]}</h2>
      </div>
      <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {el && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Align on page</p>
            <div className="flex gap-0.5 rounded-lg bg-muted p-0.5">
              <SegmentButton label="Align left" icon={AlignStartVertical} onClick={() => alignOnPage('left')} />
              <SegmentButton label="Center horizontally" icon={AlignCenterVertical} onClick={() => alignOnPage('center-h')} />
              <SegmentButton label="Align right" icon={AlignEndVertical} onClick={() => alignOnPage('right')} />
              <SegmentButton label="Align top" icon={AlignStartHorizontal} onClick={() => alignOnPage('top')} />
              <SegmentButton label="Center vertically" icon={AlignCenterHorizontal} onClick={() => alignOnPage('center-v')} />
              <SegmentButton label="Align bottom" icon={AlignEndHorizontal} onClick={() => alignOnPage('bottom')} />
            </div>
          </div>
        )}
        {Panel && <Panel values={values} onChange={onChange} onCommit={onCommit} />}
        {type !== 'redact' && 'opacity' in values && (
          <SliderField label="Opacity" value={Math.round(values.opacity * 100)} min={5} max={100} format={(v) => `${v}%`} onChange={(v) => onChange({ opacity: v / 100 }, true)} onCommit={onCommit} />
        )}
        {el && (
          <SliderField label="Rotation" value={normDeg(el.rotation)} min={-180} max={180} format={(v) => `${v}°`} onChange={(rotation) => onChange({ rotation }, true)} onCommit={onCommit} />
        )}
      </div>
      {el && (
        <div className="grid grid-cols-2 gap-2 border-t p-4">
          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => actions.duplicate(el.id)}>
            <Copy className="h-3.5 w-3.5" /> Duplicate
          </Button>
          <Button variant="outline" size="sm" className="rounded-lg text-destructive hover:text-destructive" onClick={() => actions.remove(el.id)}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>
      )}
    </div>
  );
}