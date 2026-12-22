import { PDFArray, PDFDict, PDFName, PDFRef, PDFStream } from 'pdf-lib';

const N = (key) => PDFName.of(key);

// Annotations that only carry comments, files or media. The rest are kept because
// they can hold visible content, such as highlights, stamps and links.
const REMOVED_ANNOTATIONS = new Set(['Text', 'Popup', 'FileAttachment', 'Sound', 'Movie', 'Screen', 'RichMedia', '3D'].map(N));
const COMMENT_KEYS = ['T', 'Subj', 'RC', 'NM', 'CreationDate', 'M', 'Popup', 'IRT', 'RT'].map(N);

const isDict = (object) => object instanceof PDFDict;
const isScript = (object) => isDict(object) && object.lookup(N('S')) === N('JavaScript');
const isXmp = (object) => object instanceof PDFStream
  && (object.dict.lookup(N('Type')) === N('Metadata') || object.dict.lookup(N('Subtype')) === N('XML'));

// Visits every dictionary and array that can be reached from the trailer.
// Returns the references found on the way.
function walk(context, visit) {
  const refs = new Set();
  const { Root, Info, Encrypt } = context.trailerInfo;
  const stack = [Root, Info, Encrypt];
  while (stack.length) {
    let object = stack.pop();
    if (object instanceof PDFRef) {
      if (refs.has(object)) continue;
      refs.add(object);
      object = context.lookup(object);
    }
    if (object instanceof PDFStream) object = object.dict;
    if (isDict(object)) {
      visit?.(object);
      stack.push(...object.values());
    } else if (object instanceof PDFArray) {
      visit?.(object);
      for (const item of object.asArray()) stack.push(item);
    }
  }
  return refs;
}

function cleanAnnotations(page) {
  const annotations = page.node.lookup(N('Annots'));
  if (!(annotations instanceof PDFArray)) return;
  for (let i = annotations.size() - 1; i >= 0; i -= 1) {
    const annotation = annotations.lookup(i);
    if (!isDict(annotation)) {
      // Flattening a form can leave a reference to a deleted field.
      annotations.remove(i);
      continue;
    }
    const subtype = annotation.lookup(N('Subtype'));
    if (REMOVED_ANNOTATIONS.has(subtype)) {
      annotations.remove(i);
      // Structure trees and replies can still point here, so empty it as well.
      for (const key of annotation.keys()) annotation.delete(key);
    } else if (subtype !== N('Widget') && subtype !== N('Link')) {
      COMMENT_KEYS.forEach((key) => annotation.delete(key));
      // Free text shows its contents on the page. Elsewhere they are a comment.
      if (subtype !== N('FreeText')) annotation.delete(N('Contents'));
    }
  }
}

// Resources can use any name, so check values and owners before deleting a key.
function cleanObject(object) {
  if (object instanceof PDFArray) {
    for (let i = object.size() - 1; i >= 0; i -= 1) {
      if (isScript(object.lookup(i))) object.remove(i);
    }
    return;
  }
  for (const key of object.keys()) {
    const value = object.lookup(key);
    if (isXmp(value) || isScript(value)) object.delete(key);
  }
  if (object.lookup(N('AF')) instanceof PDFArray) object.delete(N('AF'));
  const type = object.lookup(N('Type'));
  if (type === N('Filespec') || type === N('F') || object.has(N('UF'))) object.delete(N('EF'));
  if (type === N('Catalog') || type === N('Page') || object.lookup(N('Subtype')) === N('Form')) {
    object.delete(N('PieceInfo'));
    object.delete(N('LastModified'));
  }
  if (object.lookup(N('S')) === N('Rendition')) object.delete(N('JS'));
}

// Removes document properties, XMP metadata, attachments, comments and scripts.
// Visible page content stays in place. Call it after flattening form fields.
export function sanitizePdf(pdf) {
  const { catalog, context } = pdf;
  const names = catalog.lookup(N('Names'));
  if (isDict(names)) {
    names.delete(N('EmbeddedFiles'));
    names.delete(N('JavaScript'));
  }
  catalog.delete(N('Collection'));
  pdf.getPages().forEach(cleanAnnotations);
  walk(context, cleanObject);

  // Replace the whole dictionary because it can hold custom fields.
  context.trailerInfo.Info = undefined;
  context.trailerInfo.ID = undefined;
  pdf.setProducer('PdfFlow');
  pdf.setCreator('PdfFlow');

  // pdf-lib also saves objects that nothing refers to, so removed data has to be
  // deleted from the file itself.
  const used = walk(context);
  for (const [ref] of context.enumerateIndirectObjects()) {
    if (!used.has(ref)) context.delete(ref);
  }
}
