export const FONT_OPTIONS = [
  { value: 'Sans Serif', label: 'Sans Serif', stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  { value: 'Arial', label: 'Arial', stack: 'Arial, Helvetica, sans-serif' },
  { value: 'Helvetica', label: 'Helvetica', stack: 'Helvetica, Arial, sans-serif' },
  { value: 'Calibri', label: 'Calibri', stack: 'Calibri, Candara, Segoe, "Segoe UI", sans-serif' },
  { value: 'Segoe UI', label: 'Segoe UI', stack: '"Segoe UI", Frutiger, "Frutiger Linotype", sans-serif' },
  { value: 'Verdana', label: 'Verdana', stack: 'Verdana, Geneva, sans-serif' },
  { value: 'Tahoma', label: 'Tahoma', stack: 'Tahoma, Geneva, sans-serif' },
  { value: 'Trebuchet MS', label: 'Trebuchet MS', stack: '"Trebuchet MS", Helvetica, sans-serif' },
  { value: 'Times New Roman', label: 'Times New Roman', stack: '"Times New Roman", Times, serif' },
  { value: 'Georgia', label: 'Georgia', stack: 'Georgia, "Times New Roman", serif' },
  { value: 'Garamond', label: 'Garamond', stack: 'Garamond, Baskerville, "Baskerville Old Face", serif' },
  { value: 'Book Antiqua', label: 'Book Antiqua', stack: '"Book Antiqua", "Palatino Linotype", Palatino, serif' },
  { value: 'Palatino', label: 'Palatino', stack: 'Palatino, "Palatino Linotype", "Book Antiqua", serif' },
  { value: 'Cambria', label: 'Cambria', stack: 'Cambria, Georgia, serif' },
  { value: 'Courier', label: 'Courier', stack: '"Courier New", Courier, monospace' },
  { value: 'Consolas', label: 'Consolas', stack: 'Consolas, "Andale Mono", monospace' },
  { value: 'Lucida Console', label: 'Lucida Console', stack: '"Lucida Console", Monaco, monospace' },
  { value: 'Comic Sans MS', label: 'Comic Sans MS', stack: '"Comic Sans MS", "Comic Sans", cursive' },
  { value: 'Brush Script MT', label: 'Brush Script MT', stack: '"Brush Script MT", "Brush Script Std", cursive' },
  { value: 'Impact', label: 'Impact', stack: 'Impact, Haettenschweiler, "Franklin Gothic Bold", sans-serif' },
  { value: 'Century', label: 'Century', stack: 'Century, "Century Schoolbook", serif' },
];

export const fontStack = (family) =>
  (FONT_OPTIONS.find((f) => f.value === family) || FONT_OPTIONS[0]).stack;

// PDF.js registers embedded PDF fonts in the browser under a generated family
// name (for example "g_d0_f1"). Keep using that face for edits to existing
// text instead of immediately substituting Arial/Helvetica. The normal editor
// font remains as a fallback for missing glyphs in subset fonts.
const activeFontStack = (el) => el.sourceFontFamily
  ? `"${String(el.sourceFontFamily).replace(/["\\]/g, '')}", ${fontStack(el.fontFamily)}`
  : fontStack(el.fontFamily);

export const LINE_HEIGHT = 1.25;

export function cssFont(el, scale = 1) {
  // Honour a granular font-weight (medium 500, semibold 600, …) when present —
  // a medium-weight original re-set at 400 looks too light, at 700 too dark.
  const weight = el.fontWeight ?? (el.bold ? 700 : 400);
  return `${el.italic ? 'italic ' : ''}${weight} ${el.fontSize * scale}px ${activeFontStack(el)}`;
}

// Maps a PDF.js font name (the item's fontName, or the CSS family exposed in
// content.styles) to one of the editor's supported families plus bold/italic
// flags. PDF font names usually embed style hints (e.g. "Arial-BoldMT",
// "Times-Italic", "Helvetica-BoldOblique").
export function detectFontFromPdfName(fontName = '') {
  const name = String(fontName).toLowerCase();
  let fontFamily = 'Helvetica';
  if (name.includes('times') || name.includes('roman') || name.includes('serif') || name.includes('garamond') || name.includes('georgia')) {
    fontFamily = 'Times New Roman';
  } else if (name.includes('courier') || name.includes('mono') || name.includes('consol')) {
    fontFamily = 'Courier';
  } else if (name.includes('arial') || name.includes('helvetica') || name.includes('helv') || name.includes('sans') || name.includes('lato') || name.includes('open') || name.includes('calibri')) {
    fontFamily = name.includes('arial') ? 'Arial' : 'Helvetica';
  }
  const bold = /bold|black|heavy|semibold|semi|demi|condensed|medium/.test(name);
  const italic = /italic|oblique|slant/.test(name);
  return { fontFamily, bold, italic };
}

export const textCss = (el, scale) => ({
  fontFamily: activeFontStack(el),
  fontSize: el.fontSize * scale,
  fontWeight: el.fontWeight ?? (el.bold ? 700 : 400),
  fontStyle: el.italic ? 'italic' : 'normal',
  letterSpacing: (el.letterSpacing || 0) * scale,
  wordSpacing: (el.wordSpacing || 0) * scale,
  textDecoration: el.underline ? 'underline' : 'none',
  color: el.color,
  // PDF text is already positioned from its extracted baseline. Extra CSS
  // leading shifts the visible glyphs slightly downward, so embedded source
  // text uses a tight line box; newly added multi-line text keeps 1.25.
  lineHeight: el.sourceFontFamily ? 1.16 : LINE_HEIGHT,
  textAlign: el.align,
  whiteSpace: el.align === 'justify' ? 'pre-wrap' : 'pre',
});
