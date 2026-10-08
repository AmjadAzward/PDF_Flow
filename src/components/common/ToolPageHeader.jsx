import React from 'react';

export default function ToolPageHeader({ icon: Icon, title, description }) {
  return (
    <div className="text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <h1 className="mt-5 font-display text-5xl tracking-tight sm:text-6xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground sm:text-base">{description}</p>
    </div>
  );
}