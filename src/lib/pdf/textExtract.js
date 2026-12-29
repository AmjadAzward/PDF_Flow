import { withTextMetrics, textWidth } from './elements';
import { uid } from './utils';
import { pdfjsLib } from './pdfjs';

// pdf.js text content lives in PDF user space (bottom-left origin). The page's
// viewport (scale 1) already reflects the built-in rotation, and the editor's
// page.w/h equal that viewport — so converting through the viewport lands text
// in the same top-left coordinate system the overlay elements use.

const cache = new Map();
const key = (srcId, index) => `${srcId}:${index}`;

// pdf.js stores each parsed font (a Font object with .name, .bold, .italic,
// .black) in the page's object map, keyed by the fontName id carried on text
// items. The id itself ("g_d0_f1") carries no style info, and the CSS family
// pdf.js exposes in content.styles is often generic ("sans-serif") — so to
// reliably recover weight/family we resolve the actual Font object. Fonts are
// loaded while the page renders, so by the time the user clicks "Edit text"
// they are available; if not, we fall back to name-string detection.
const fontInfoCache = new Map();

// pdf.js stores parsed Font objects (carrying .name, .bold, .italic, .black)
// in the document-wide commonObjs — NOT in page.objs — keyed by ids that
// begin with "g_". content.styles[fontName].fontFamily is only a generic
// "sans-serif"/"serif"/"monospace" with no weight info, so without resolving
// the Font object the bold/italic of existing text can never be recovered and
// the "Edit existing text" tool drops the weight. We resolve from commonObjs
// (falling back to page.objs) and WAIT for the font if it is still loading,
// rather than giving up the moment has() is false (which loses a race when
// text is extracted before fonts finish loading).
function waitForObj(store, id, timeoutMs = 3000) {
  if (!store || typeof store.get !== 'function') return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(v || null);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    try {
      // The two-arg callback form waits for resolution (firing on the next
      // microtask if already resolved); the zero-arg form throws when pending.
      const maybePromise = store.get(id, (data) => finish(data));
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then((data) => finish(data), () => finish(null));
      }
    } catch {
      finish(null);
    }
  });
}

async function loadFontInfo(pdfDoc, srcId, page, fontId) {
  if (!fontId) return null;
  const cacheKey = `${srcId}:${fontId}`;
  if (fontInfoCache.has(cacheKey)) return fontInfoCache.get(cacheKey);
  const font =
    (await waitForObj(pdfDoc?.commonObjs, fontId)) ||
    (await waitForObj(page.commonObjs, fontId)) ||
    (await waitForObj(page.objs, fontId));
  let info = null;
  if (font) {
    const name = font.name || font.fallbackName || '';
    // PDF fonts frequently carry the weight/style only in the PostScript
    // name (e.g. "Arial-BoldMT", "Times-Italic"); pdf.js itself sets
    // font.bold only when the name contains "bold", so also run our own
    // broader name-string check (heavy/semibold/demi/medium/...) to recover
    // weights pdf.js misses, otherwise the "Edit existing text" tool drops
    // bold/italic from the replacement.
    const fb = styleFromName(name);
    // pdf.js only exposes a boolean bold flag, but PDFs commonly use intermediate
    // weights (medium 500, semibold 600). Recover the real weight from the
    // PostScript name so the replacement renders at the same weight as the
    // original instead of snapping to 400/700 (which looks too light/too dark).
    const nameWeight = fb.weight;
    const weight = (font.bold || font.black) ? Math.max(700, nameWeight) : nameWeight;
    info = {
      name,
      // loadedName is the actual @font-face family PDF.js installed in the
      // document. It preserves the embedded face's real glyph shapes/metrics.
      loadedName: font.loadedName || '',
      weight,
      bold: weight >= 600,
      italic: !!font.italic || fb.italic,
    };
  }
  fontInfoCache.set(cacheKey, info);
  return info;
}

// Strip subset prefixes ("AAAAAA+Times-Bold" → "Times-Bold") before matching.
function familyFromName(rawName) {
  const name = String(rawName || '').replace(/^[A-Z]{6}\+/, '').toLowerCase();
  // Monospace
  if (name.includes('consolas')) return 'Consolas';
  if (name.includes('lucida') && name.includes('console')) return 'Lucida Console';
  if (name.includes('courier') || name.includes('mono')) return 'Courier';
  // Decorative
  if (name.includes('comic') || name.includes('chalkduster')) return 'Comic Sans MS';
  if (name.includes('brush') || name.includes('script')) return 'Brush Script MT';
  if (name.includes('impact') || name.includes('haettenschweiler') || name.includes('franklin')) return 'Impact';
  // Sans-serif families — checked BEFORE the generic serif/roman signals,
  // because "Roman" in PostScript names often just means the upright cut of a
  // sans-serif font (e.g. "Frutiger-Roman"), not Times.
  if (name.includes('verdana')) return 'Verdana';
  if (name.includes('tahoma')) return 'Tahoma';
  if (name.includes('trebuchet')) return 'Trebuchet MS';
  if (name.includes('segoe')) return 'Segoe UI';
  if (name.includes('calibri') || name.includes('candara')) return 'Calibri';
  // DejaVu / Bitstream Vera are wide, Verdana-proportioned faces; Verdana is the
  // closest font installed on common systems (Georgia for the serif cut).
  if (/dejavu|bitstream\s*vera/.test(name)) return name.includes('serif') && !name.includes('sans') ? 'Georgia' : 'Verdana';
  // Metric-compatible Arial clones (Liberation Sans, Arimo, Nimbus Sans) must
  // map to Arial — falling through to the generic "Sans Serif" (system UI font,
  // e.g. Segoe UI) renders a visibly heavier bold than the original.
  if (name.includes('arial') || /liberation\s*sans|arimo|nimbus\s*sans/.test(name)) return 'Arial';
  if (name.includes('helvetica') || name.includes('helv')) return 'Helvetica';
  if (name.includes('sans') || name.includes('lato') || name.includes('open') || name.includes('frutiger') || name.includes('myriad') || name.includes('univers') || name.includes('futura') || name.includes('gill') || name.includes('optima') || name.includes('avant')) return 'Sans Serif';
  // Serif families
  if (name.includes('garamond') || name.includes('baskerville')) return 'Garamond';
  if (name.includes('bookantiqua') || name.includes('antiqua')) return 'Book Antiqua';
  if (name.includes('palatino')) return 'Palatino';
  if (name.includes('cambria') || name.includes('century')) return 'Cambria';
  if (name.includes('georgia')) return 'Georgia';
  if (name.includes('times')) return 'Times New Roman';
  // Generic fallbacks
  if (name.includes('serif') || name.includes('roman')) return 'Times New Roman';
  return 'Sans Serif';
}

function styleFromName(rawName) {
  const name = String(rawName || '').replace(/^[A-Z]{6}\+/, '').toLowerCase();
  // "condensed" is a width axis, not a weight — ignore it. Map the rest to the
  // nearest CSS font-weight so a medium/semibold original isn't forced to 400
  // (too light) or 700 (too dark).
  let weight = 400;
  if (/black|ultra|heavy/.test(name)) weight = 800;
  else if (/bold/.test(name)) weight = 700;
  else if (/semibold|demi/.test(name)) weight = 600;
  else if (/medium/.test(name)) weight = 500;
  return {
    weight,
    bold: weight >= 600,
    italic: /italic|oblique|slant/.test(name),
  };
}

// Symbol/Dingbat bullets (ZapfDingbats, Symbol) often decode to private-use
// code points, which render as missing-glyph boxes when re-set in a body font.
// Replace those with a standard bullet so list markers survive editing.
function normalizeBullet(str) {
  return str.replace(/[\uE000-\uF8FF\uF900-\uFAFF]/g, '•');
}

export async function extractPageTextLines(pdfDoc, srcId, index) {
  if (!pdfDoc || !srcId) return [];
  const k = key(srcId, index);
  if (cache.has(k)) return cache.get(k);

  const page = await pdfDoc.getPage(index + 1);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();

  // Resolve the real Font object for every font used on the page (bold/italic
  // flags + PostScript name), so detection doesn't rely on the opaque font id.
  const fontIds = new Set();
  for (const it of content.items) {
    if (it.str && it.str.trim() && it.fontName) fontIds.add(it.fontName);
  }
  const fontInfoMap = new Map();
  if (fontIds.size) {
    const infos = await Promise.all([...fontIds].map((id) => loadFontInfo(pdfDoc, srcId, page, id)));
    [...fontIds].forEach((id, i) => fontInfoMap.set(id, infos[i]));
  }

  const raw = [];
  for (const it of content.items) {
    if (!it.str || !it.str.trim()) continue;
    const tm = it.transform;
    // PDF.js's text layer derives the font height from the viewport-transformed
    // matrix: fontHeight = sqrt(tx[2]^2 + tx[3]^2). Using the raw item transform
    // (or the wrong indices) under-reads the size on rotated/skewed pages, which
    // made edited text render smaller than the original.
    const tx = pdfjsLib.Util.transform(viewport.transform, tm);
    const fontSize = Math.hypot(tx[2], tx[3]) || Math.abs(it.height) || 12;
    const [vx, vy] = viewport.convertToViewportPoint(tm[4], tm[5]); // baseline-left, top-left origin
    const fi = fontInfoMap.get(it.fontName);
    const style = content.styles?.[it.fontName];
    const realName = fi?.name || style?.fontFamily || it.fontName || '';
    const fallback = styleFromName(realName);
    raw.push({
      str: normalizeBullet(it.str),
      x: vx,
      y: vy - fontSize * 0.92, // baseline → approx glyph top (ascent)
      w: it.width,
      h: fontSize,
      baselineY: vy,
      fontSize,
      fontName: realName,
      sourceFontFamily: fi?.loadedName || '',
      weight: fi ? fi.weight : fallback.weight,
      bold: fi ? fi.bold : fallback.bold,
      italic: fi ? fi.italic : fallback.italic,
    });
  }

  raw.sort((a, b) => a.baselineY - b.baselineY || a.x - b.x);
  const lines = [];
  for (const r of raw) {
    const line = lines.find((l) => Math.abs(l.baselineY - r.baselineY) < r.fontSize * 0.4);
    if (line) line.items.push(r);
    else lines.push({ baselineY: r.baselineY, fontSize: r.fontSize, items: [r] });
  }

  const result = lines.map((l) => {
    l.items.sort((a, b) => a.x - b.x);
    // Split the line into runs of identical font/weight/italic so mixed styling
    // (e.g. regular text followed by bold) survives editing instead of the whole
    // line collapsing to one style. A run's width extends to the next run's start
    // so the spacing between runs (incl. justified gaps) is preserved.
    const runs = [];
    l.items.forEach((it, i) => {
      const prev = l.items[i - 1];
      const last = runs[runs.length - 1];
      const gap = prev ? it.x - (prev.x + prev.w) : 0;
      const spaced = prev && gap > it.fontSize * 0.25;
      // Text cells in a table often share the exact same baseline and font.
      // A large gap is a column boundary, not a long word-space; keep each
      // cell as its own editable element so DESCRIPTION, QTY and TOTAL do not
      // collapse into one sentence when selected.
      // Form labels and their values can be separated by less than a full
      // character width (for example "Issued Date   2026/09/25"). A 0.6em
      // threshold is safely above ordinary word spacing but keeps those
      // adjacent fields from merging into one editable sentence.
      const columnBreak = prev && gap > it.fontSize * 0.6;
      if (!columnBreak && last && last.fontName === it.fontName && last.sourceFontFamily === it.sourceFontFamily && last.weight === it.weight && last.italic === it.italic) {
        last.str += (spaced ? ' ' : '') + it.str;
        last.end = it.x + it.w;
        return;
      }
      if (last) {
        if (spaced && !columnBreak) last.str += ' ';
        last.end = columnBreak ? prev.x + prev.w : it.x;
      }
      runs.push({
        str: it.str, x: it.x, y: it.y, end: it.x + it.w, fontSize: it.fontSize,
        fontName: it.fontName, sourceFontFamily: it.sourceFontFamily, weight: it.weight, italic: it.italic,
      });
    });
    const x0 = Math.min(...l.items.map((i) => i.x));
    const x1 = Math.max(...l.items.map((i) => i.x + i.w));
    const y0 = Math.min(...l.items.map((i) => i.y));
    return {
      str: runs.map((r) => r.str).join(''),
      x: x0,
      y: y0,
      w: x1 - x0,
      h: l.fontSize,
      fontSize: l.fontSize,
      runs: runs.map(({ end, ...r }) => ({ ...r, w: end - r.x })),
    };
  });

  cache.set(k, result);
  return result;
}

export function findTextLineAt(lines, point, tolerance = 3) {
  // Exact box hit first.
  const exact = lines.find(
    (l) =>
      point.x >= l.x - tolerance &&
      point.x <= l.x + l.w + tolerance &&
      point.y >= l.y - tolerance &&
      point.y <= l.y + l.h + tolerance
  );
  if (exact) return exact;

  // Fallback: match the text row by a generous vertical band (so a click that
  // lands on descenders/ascenders or slightly off still hits), then pick the
  // line whose horizontal extent contains — or is nearest to — the click.
  // This matters because some PDFs report a zero/tiny text-item width, which
  // would otherwise make the box far too narrow to click.
  const inRow = lines.filter((l) => {
    const top = l.y;
    const bottom = l.y + l.h;
    return point.y >= top - l.fontSize && point.y <= bottom + l.fontSize * 0.4;
  });
  if (!inRow.length) return null;

  let best = null;
  let bestDist = Infinity;
  for (const l of inRow) {
    const left = l.x - tolerance;
    const right = l.x + l.w + tolerance;
    if (point.x >= left && point.x <= right) return l;
    const dist = point.x < left ? left - point.x : point.x - right;
    if (dist < bestDist) { bestDist = dist; best = l; }
  }
  return best;
}

// Builds a white cover rectangle (to hide the original glyphs) plus a matching
// editable text element on top, so existing content can be retyped.
export function createTextReplacement(line, clickX = line.x) {
  // Select only the style run/cell under the pointer. This is especially
  // important for table rows, where several independent cells share a baseline.
  const targetRun = line.runs.find((run) => clickX >= run.x && clickX <= run.x + run.w)
    || [...line.runs].sort((a, b) => Math.abs((a.x + a.w / 2) - clickX) - Math.abs((b.x + b.w / 2) - clickX))[0];
  const cover = {
    id: uid(),
    type: 'shape',
    shape: 'rect',
    x: targetRun.x - 1,
    y: targetRun.y - 1,
    w: targetRun.w + 2,
    // Reach below the baseline far enough (~0.22em) to hide descenders (g, p, y),
    // otherwise a sliver of the original glyph stays visible under the new text.
    h: targetRun.fontSize * 1.14 + 2,
    fill: '#ffffff',
    stroke: 'transparent',
    strokeWidth: 0,
    opacity: 1,
    rotation: 0,
  };
  // One text element per style run, using the real PostScript name (resolved
  // from the Font object) for the family and the recovered weight/italic.
  const texts = [targetRun].map((run) =>
    withTextMetrics(fitToWidth({
      id: uid(),
      type: 'text',
      x: run.x,
      y: run.y,
      text: run.str,
      fontFamily: familyFromName(run.fontName),
      sourceFontFamily: run.sourceFontFamily,
      fontSize: run.fontSize,
      color: '#000000',
      fontWeight: run.weight,
      bold: run.weight >= 600,
      italic: run.italic,
      underline: false,
      align: 'left',
      opacity: 1,
      rotation: 0,
    }, run.w))
  );
  // The run under the click is the one opened for editing.
  const focus = texts[0];
  return { cover, texts, focus };
}

// The substitute font rarely has the exact widths of the original (and justified
// lines stretch their spaces), so add word/letter spacing until the text is as
// wide as the original run. Skipped when the widths are too far apart to be a
// spacing difference (e.g. a zero-width item reported by the PDF).
function fitToWidth(el, target) {
  const natural = textWidth(el);
  const extra = target - natural;
  if (natural <= 0 || Math.abs(extra) < 0.3 || Math.abs(extra) > natural * 0.3) return el;
  const spaces = (el.text.match(/ /g) || []).length;
  return extra > 0 && spaces
    ? { ...el, wordSpacing: extra / spaces }
    : { ...el, letterSpacing: extra / el.text.length };
}
