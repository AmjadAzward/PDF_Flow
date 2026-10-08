// Parses "1-3, 5, 7-10" into groups of zero-based page indexes.
export function parseRanges(input, total) {
  const groups = [];
  for (const raw of input.split(',')) {
    const part = raw.trim();
    if (!part) continue;
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) throw new Error(`"${part}" is not a valid page or range.`);
    const start = Number(m[1]);
    const end = m[2] ? Number(m[2]) : start;
    if (start < 1 || end > total || start > end) {
      throw new Error(`"${part}" is outside pages 1–${total}.`);
    }
    groups.push({ label: part.replace(/\s/g, ''), indexes: range(start - 1, end - 1) });
  }
  if (!groups.length) throw new Error('Enter at least one page or range.');
  return groups;
}

export function everyNPages(n, total) {
  if (!Number.isInteger(n) || n < 1) throw new Error('Enter a whole number of pages.');
  const groups = [];
  for (let s = 0; s < total; s += n) {
    const e = Math.min(s + n - 1, total - 1);
    groups.push({ label: s === e ? `${s + 1}` : `${s + 1}-${e + 1}`, indexes: range(s, e) });
  }
  return groups;
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);