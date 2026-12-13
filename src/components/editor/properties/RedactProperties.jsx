import React from 'react';
import ColorField from './ColorField';

export default function RedactProperties({ values, onChange, onCommit }) {
  return (
    <div className="space-y-5">
      <p className="text-xs text-muted-foreground">
        Cover the entire sensitive area. Export turns all pages into images and removes covered content from the copy. Original files and drafts still contain it. Review the download before sharing.
      </p>
      <ColorField label="Box color" value={values.fill} onChange={(fill, t) => onChange({ fill }, t)} onCommit={onCommit} />
    </div>
  );
}