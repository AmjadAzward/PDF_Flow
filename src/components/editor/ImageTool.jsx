import React from 'react';
import { toast } from '@/components/ui/use-toast';
import { ACCEPTED_IMAGE_TYPES } from '@/lib/pdf/config';
import { loadImage, readAsDataURL } from '@/lib/pdf/utils';

const MAX_IMAGE_MB = 20;

// Hidden picker: validates a JPG/PNG/WEBP and returns it as a data URL with its size.
export default function ImageTool({ inputRef, onImage }) {
  const handle = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast({ variant: 'destructive', title: 'Unsupported image', description: 'Please choose a JPG, PNG or WEBP image.' });
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'Image too large', description: `Images must be under ${MAX_IMAGE_MB} MB.` });
      return;
    }
    const src = await readAsDataURL(file);
    const img = await loadImage(src);
    onImage(src, img.naturalWidth, img.naturalHeight);
  };

  return (
    <input
      ref={inputRef}
      type="file"
      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      className="hidden"
      tabIndex={-1}
      aria-hidden="true"
      onChange={handle}
    />
  );
}