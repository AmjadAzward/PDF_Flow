export function lineEndpoints(el) {
  const x1 = el.flipX ? el.w : 0;
  const y1 = el.flipY ? el.h : 0;
  return { x1, y1, x2: el.w - x1, y2: el.h - y1 };
}

export const arrowSize = (el) => Math.max(10, el.strokeWidth * 4);

export function arrowHead({ x1, y1, x2, y2 }, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const spread = Math.PI / 7;
  return [
    [x2, y2],
    [x2 - size * Math.cos(a - spread), y2 - size * Math.sin(a - spread)],
    [x2 - size * Math.cos(a + spread), y2 - size * Math.sin(a + spread)],
  ];
}

export function rotateVec(x, y, deg) {
  const t = (deg * Math.PI) / 180;
  return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
}

export const normDeg = (d) => ((((d || 0) + 180) % 360) + 360) % 360 - 180;