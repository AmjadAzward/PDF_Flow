import React from 'react';
import ColorField from './ColorField';
import SliderField from './SliderField';

export default function DrawProperties({ values, onChange, onCommit }) {
  return (
    <div className="space-y-5">
      <ColorField label="Pen color" value={values.color} onChange={(color, t) => onChange({ color }, t)} onCommit={onCommit} />
      <SliderField
        label="Pen width"
        value={values.width}
        min={1}
        max={24}
        format={(v) => `${v} pt`}
        onChange={(width) => onChange({ width }, true)}
        onCommit={onCommit}
      />
    </div>
  );
}