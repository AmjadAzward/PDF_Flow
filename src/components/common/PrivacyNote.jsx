import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PrivacyNote({ className }) {
  return (
    <p className={cn('flex items-start gap-2 text-xs leading-relaxed text-muted-foreground', className)}>
      <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-primary" />
      <span>
        Your files are processed temporarily and automatically deleted after processing. They never leave your device.
      </span>
    </p>
  );
}