import React from 'react';

export default function ToolPageHeader({ icon: Icon, title, description }) {
  return (
    <div className="text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-sm shadow-primary/10 ring-4 ring-primary/[0.04]">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 font-display text-5xl tracking-tight sm:text-6xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
    </div>
  );
}