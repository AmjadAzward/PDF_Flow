import React from 'react';
import ColorField from './ColorField';

const HIGHLIGHT_PRESETS = ['#facc15', '#4ade80', '#60a5fa', '#f472b6', '#fb923c'];

export default function HighlightProperties({ values, onChange, onCommit }) {
  return (
    <ColorField
      label="Highlight color"
      presets={HIGHLIGHT_PRESETS}
      value={values.color}
      onChange={(color, t) => onChange({ color }, t)}
      onCommit={onCommit}
    />
  );
}