import { jsPDF } from 'jspdf';

const SIZES = {
  a4: 'a4',
  letter: 'letter',
  legal: 'legal',
};

function stripInline(text) {
  return String(text || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

export function markdownToBlocks(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) { i += 1; continue; }

    if (trimmed.startsWith('```')) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', text: codeLines.join('\n') });
      continue;
    }

    if (/^([-*_]){3,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: stripInline(heading[2]) });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', text: stripInline(quoteLines.join(' ')) });
      continue;
    }

    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
      const parseRow = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => stripInline(cell.trim()));
      const headers = parseRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(stripInline(lines[i].trim().replace(/^[-*+]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(stripInline(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length
      && lines[i].trim()
      && !lines[i].trim().startsWith('#')
      && !lines[i].trim().startsWith('```')
      && !lines[i].trim().startsWith('>')
      && !/^[-*+]\s+/.test(lines[i].trim())
      && !/^\d+\.\s+/.test(lines[i].trim())
      && !/^([-*_]){3,}$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'p', text: stripInline(paraLines.join(' ')) });
  }
  return blocks;
}

export function exportMarkdownToPdf(markdown, { pageSize = 'a4', margin = 52, title = '' } = {}) {
  const doc = new jsPDF({ unit: 'pt', format: SIZES[pageSize] || 'a4', compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  if (title.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(24, 24, 27);
    const wrapped = doc.splitTextToSize(title.trim(), contentWidth);
    doc.text(wrapped, margin, y + 20);
    y += wrapped.length * 30 + 10;
    doc.setDrawColor(202, 62, 28);
    doc.setLineWidth(1.5);
    doc.line(margin, y, margin + 48, y);
    y += 20;
  }

  const blocks = markdownToBlocks(markdown);
  for (const block of blocks) {
    if (block.type === 'heading') {
      const sizes = { 1: 22, 2: 17, 3: 14, 4: 12, 5: 11, 6: 10.5 };
      const size = sizes[block.level] || 12;
      const lineHeight = size * 1.35;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(size);
      doc.setTextColor(24, 24, 27);
      const lines = doc.splitTextToSize(block.text, contentWidth);
      y += block.level <= 2 ? 12 : 8;
      ensureSpace(lines.length * lineHeight + 8);
      doc.text(lines, margin, y + size * 0.8);
      y += lines.length * lineHeight + (block.level === 1 ? 8 : 4);
      if (block.level === 1) {
        doc.setDrawColor(228, 228, 231);
        doc.setLineWidth(0.75);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
      }
    } else if (block.type === 'p') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(39, 39, 42);
      const lines = doc.splitTextToSize(block.text, contentWidth);
      const lh = 15.5;
      ensureSpace(lh * 2);
      for (const line of lines) {
        ensureSpace(lh);
        doc.text(line, margin, y + 10);
        y += lh;
      }
      y += 8;
    } else if (block.type === 'ul' || block.type === 'ol') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(39, 39, 42);
      const lh = 15;
      block.items.forEach((item, index) => {
        const marker = block.type === 'ul' ? '•' : `${index + 1}.`;
        const lines = doc.splitTextToSize(item, contentWidth - 18);
        ensureSpace(lh * lines.length);
        doc.text(marker, margin + 2, y + 10);
        lines.forEach((line) => {
          ensureSpace(lh);
          doc.text(line, margin + 18, y + 10);
          y += lh;
        });
        y += 2;
      });
      y += 6;
    } else if (block.type === 'quote') {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10.5);
      doc.setTextColor(82, 82, 91);
      const lines = doc.splitTextToSize(block.text, contentWidth - 18);
      const height = lines.length * 15 + 8;
      ensureSpace(height);
      doc.setDrawColor(202, 62, 28);
      doc.setLineWidth(2.5);
      doc.line(margin, y, margin, y + height - 4);
      lines.forEach((line) => {
        doc.text(line, margin + 14, y + 12);
        y += 15;
      });
      y += 12;
    } else if (block.type === 'code') {
      doc.setFont('courier', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(24, 24, 27);
      const wrapped = block.text.split('\n').flatMap((line) => doc.splitTextToSize(line || ' ', contentWidth - 20));
      const boxH = wrapped.length * 13 + 16;
      ensureSpace(Math.min(boxH, pageHeight - margin * 2));
      doc.setFillColor(244, 244, 245);
      doc.roundedRect(margin, y, contentWidth, Math.min(boxH, pageHeight - margin - y), 6, 6, 'F');
      y += 14;
      wrapped.forEach((line) => {
        if (y + 13 > pageHeight - margin) {
          doc.addPage();
          y = margin + 12;
        }
        doc.text(line, margin + 10, y + 6);
        y += 13;
      });
      y += 14;
    } else if (block.type === 'table') {
      const colCount = Math.max(1, block.headers.length);
      const colW = contentWidth / colCount;
      const drawRow = (cells, isHeader) => {
        doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
        doc.setFontSize(9.5);
        const wrappedCols = cells.map((cell) => doc.splitTextToSize(cell || '', colW - 10));
        const maxLines = Math.max(1, ...wrappedCols.map((c) => c.length));
        const rowH = maxLines * 13 + 10;
        ensureSpace(rowH);
        if (isHeader) {
          doc.setFillColor(244, 244, 245);
          doc.rect(margin, y, contentWidth, rowH, 'F');
        }
        doc.setDrawColor(228, 228, 231);
        doc.setLineWidth(0.5);
        doc.rect(margin, y, contentWidth, rowH);
        doc.setTextColor(isHeader ? 24 : 63, isHeader ? 24 : 63, isHeader ? 27 : 70);
        wrappedCols.forEach((lines, colIndex) => {
          doc.text(lines, margin + colIndex * colW + 5, y + 14);
        });
        y += rowH;
      };
      drawRow(block.headers, true);
      block.rows.forEach((row) => drawRow(row, false));
      y += 12;
    } else if (block.type === 'hr') {
      ensureSpace(18);
      doc.setDrawColor(212, 212, 216);
      doc.setLineWidth(0.75);
      doc.line(margin, y + 6, pageWidth - margin, y + 6);
      y += 16;
    }
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
