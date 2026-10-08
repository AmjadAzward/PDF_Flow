import React, { useRef } from 'react';
import { ImageUp } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { ACCEPTED_IMAGE_TYPES } from '@/lib/pdf/config';
import { loadImage, readAsDataURL } from '@/lib/pdf/utils';

export default function SignatureUpload({ onSave }) {
  const inputRef = useRef(null);

  const handle = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast({ variant: 'destructive', title: 'Unsupported image', description: 'Please choose a JPG, PNG or WEBP image.' });
      return;
    }
    const src = await readAsDataURL(file);
    const img = await loadImage(src);
    onSave(src, img.naturalWidth, img.naturalHeight);
  };

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className="flex h-44 w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center transition-colors hover:border-primary/60 hover:bg-primary/5"
    >
      <ImageUp className="h-6 w-6 text-primary" />
      <span className="text-sm font-medium">Upload signature image</span>
      <span className="text-xs text-muted-foreground">PNG with transparent background works best</span>
      <input ref={inputRef} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={handle} onClick={(e) => e.stopPropagation()} />
    </button>
  );
}