import { PDFObjectCopier, PDFPage } from 'pdf-lib';

// Copies pages one at a time without duplicating what they share. Calling
// PDFDocument.copyPages() once per page would embed shared images and fonts
// again for every page, which makes exports slow and many times larger.
export function createPageCopier(source, target) {
  const sourcePages = source.getPages();
  const shared = PDFObjectCopier.for(source.context, target.context);
  const copied = new Set();
  return (index) => {
    // A repeated page gets its own copy, so edits to one never reach the other.
    const copier = copied.has(index) ? PDFObjectCopier.for(source.context, target.context) : shared;
    copied.add(index);
    const node = copier.copy(sourcePages[index].node);
    return PDFPage.of(node, target.context.register(node), target);
  };
}
