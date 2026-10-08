import React from 'react';
import ColorField from './ColorField';

export default function RedactProperties({ values, onChange, onCommit }) {
  return (
    <div className="space-y-5">
      <p className="text-xs text-muted-foreground">
        Drag on the page to draw an opaque box over content. Covered text stays in the underlying PDF.
      </p>
      <ColorField label="Box color" value={values.fill} onChange={(fill, t) => onChange({ fill }, t)} onCommit={onCommit} />
    </div>
  );
}