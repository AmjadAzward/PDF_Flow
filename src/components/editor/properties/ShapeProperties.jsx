import React from 'react';
import { Circle, Minus, MoveUpRight, Square } from 'lucide-react';
import SegmentButton from './SegmentButton';
import ColorField from './ColorField';
import SliderField from './SliderField';

const SHAPES = [
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'ellipse', label: 'Circle', icon: Circle },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: MoveUpRight },
];

export default function ShapeProperties({ values, onChange, onCommit }) {
  const isLine = values.shape === 'line' || values.shape === 'arrow';
  return (
    <div className="space-y-5">
      <div className="flex gap-0.5 rounded-lg bg-muted p-0.5">
        {SHAPES.map((s) => (
          <SegmentButton key={s.id} label={s.label} icon={s.icon} active={values.shape === s.id} onClick={() => onChange({ shape: s.id })} />
        ))}
      </div>
      {!isLine && (
        <ColorField label="Fill" allowNone value={values.fill} onChange={(fill, t) => onChange({ fill }, t)} onCommit={onCommit} />
      )}
      <ColorField label="Border" value={values.stroke} onChange={(stroke, t) => onChange({ stroke }, t)} onCommit={onCommit} />
      <SliderField
        label="Border width"
        value={values.strokeWidth}
        min={isLine ? 1 : 0}
        max={20}
        format={(v) => `${v} pt`}
        onChange={(strokeWidth) => onChange({ strokeWidth }, true)}
        onCommit={onCommit}
      />
    </div>
  );
}