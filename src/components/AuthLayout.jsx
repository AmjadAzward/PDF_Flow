import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-background px-4 py-3 sm:py-5">
      <div className="w-full max-w-md">
        <div className="mb-4 text-center sm:mb-6">
          <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary sm:mb-3 sm:h-12 sm:w-12">
            <Icon className="h-5 w-5 text-primary-foreground sm:h-6 sm:w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground sm:mt-2">{subtitle}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          {children}
        </div>
        {footer && (
          <p className="mt-3 text-center text-sm text-muted-foreground sm:mt-4">{footer}</p>
        )}
      </div>
    </div>
  );
}
