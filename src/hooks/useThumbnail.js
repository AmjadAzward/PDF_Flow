import { useEffect, useRef, useState } from 'react';

const cache = new Map();

// Lazily renders a low-resolution thumbnail when it scrolls into view.
export default function useThumbnail(pdfDoc, index, key) {
  const ref = useRef(null);
  const [url, setUrl] = useState(() => cache.get(key) || null);

  useEffect(() => {
    if (url || !pdfDoc || !ref.current) return undefined;
    let cancelled = false;
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const page = await pdfDoc.getPage(index + 1);
      const vp = page.getViewport({ scale: 0.4 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise.catch(() => null);
      const data = canvas.toDataURL('image/jpeg', 0.8);
      cache.set(key, data);
      if (!cancelled) setUrl(data);
    }, { rootMargin: '400px' });
    io.observe(ref.current);
    return () => { cancelled = true; io.disconnect(); };
  }, [pdfDoc, index, key, url]);

  return [ref, url];
}