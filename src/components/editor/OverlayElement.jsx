import React from 'react';
import ElementView from '@/components/editor/elements/ElementView';
import SelectionFrame from '@/components/editor/SelectionFrame';
import TextEditor from '@/components/editor/TextEditor';
import { cn } from '@/lib/utils';

export default function OverlayElement({ el, scale, editor, interactive, eraser, onPointerDown }) {
  const selected = editor.selectedElementId === el.id;
  const editing = editor.editingId === el.id;
  const { actions } = editor;

  const finishEditing = () => {
    actions.commit();
    actions.setEditing(null);
    if (!el.text.trim()) actions.remove(el.id);
  };

  return (
    <ElementView
      el={el}
      scale={scale}
      hideContent={editing}
      onPointerDown={(e) => onPointerDown(e, el, 'move')}
      onDoubleClick={() => el.type === 'text' && actions.setEditing(el.id)}
      className={cn(
        interactive ? "touch-none before:absolute before:-inset-1.5 before:content-['']" : 'pointer-events-none',
        interactive && (eraser ? (el.type === 'draw' ? 'cursor-pointer' : 'cursor-not-allowed') : 'cursor-move')
      )}
    >
      {editing && (
        <TextEditor
          el={el}
          scale={scale}
          onChange={(text) => actions.update(el.id, { text }, { transient: true })}
          onDone={finishEditing}
        />
      )}
      {selected && !editing && interactive && !eraser && (
        <SelectionFrame onHandleDown={(e, mode) => onPointerDown(e, el, mode)} />
      )}
    </ElementView>
  );
}