import React from 'react';

export default function SelectionFrame({ onHandleDown }) {
  return (
    <>
      <div className="pointer-events-none absolute -inset-1 rounded-[3px] border-[1.5px] border-primary" />
      <div className="pointer-events-none absolute -top-6 left-1/2 h-5 w-px -translate-x-1/2 bg-primary" />
      <button
        type="button"
        aria-label="Rotate element"
        onPointerDown={(e) => onHandleDown(e, 'rotate')}
        className="absolute -top-8 left-1/2 h-3.5 w-3.5 -translate-x-1/2 cursor-grab touch-none rounded-full border-2 border-primary bg-background shadow-sm"
      />
      <button
        type="button"
        aria-label="Resize element"
        onPointerDown={(e) => onHandleDown(e, 'resize')}
        className="absolute -bottom-2.5 -right-2.5 h-3.5 w-3.5 cursor-nwse-resize touch-none rounded-[4px] border-2 border-primary bg-background shadow-sm"
      />
    </>
  );
}