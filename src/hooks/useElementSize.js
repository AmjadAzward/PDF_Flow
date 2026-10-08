import { useEffect, useState } from 'react';

export default function useElementSize(node) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!node) return undefined;
    const ro = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    );
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);
  return size;
}