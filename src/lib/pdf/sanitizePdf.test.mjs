import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PDFDocument, PDFName, PDFString } from 'pdf-lib';
import { sanitizePdf } from './sanitizePdf.js';

const N = (key) => PDFName.of(key);
const text = (value) => PDFString.of(value);

async function createSample() {
  const pdf = await PDFDocument.create();
  const { context, catalog } = pdf;
  const page = pdf.addPage([300, 300]);
  page.drawText('Visible page text', { x: 30, y: 200, size: 16 });
  pdf.setTitle('SECRET title');
  context.lookup(context.trailerInfo.Info).set(N('Company'), text('SECRET company'));

  const add = (object) => context.register(context.obj(object));
  const stream = (body, dict) => context.register(context.stream(body, dict));
  const xmp = () => stream('SECRET xmp', { Type: 'Metadata', Subtype: 'XML' });
  const script = () => ({ S: 'JavaScript', JS: text('SECRET script') });
  const file = add({ Type: 'Filespec', F: text('SECRET.txt'), EF: { F: stream('SECRET file', { Type: 'EmbeddedFile' }) } });

  catalog.set(N('Metadata'), xmp());
  catalog.set(N('Names'), context.obj({
    EmbeddedFiles: { Names: [text('SECRET.txt'), file] },
    JavaScript: { Names: [text('SECRET'), add(script())] },
  }));
  catalog.set(N('AF'), context.obj([file]));
  catalog.set(N('OpenAction'), add(script()));
  page.node.set(N('Metadata'), xmp());
  page.node.set(N('PieceInfo'), context.obj({ App: { Private: text('SECRET app data') } }));
  page.node.set(N('AA'), context.obj({ O: script() }));

  const note = add({ Type: 'Annot', Subtype: 'Text', Rect: [0, 0, 9, 9], T: text('SECRET author'), Contents: text('SECRET note') });
  const highlight = add({ Type: 'Annot', Subtype: 'Highlight', Rect: [0, 0, 9, 9], T: text('SECRET author'), Contents: text('SECRET comment') });
  const label = add({ Type: 'Annot', Subtype: 'FreeText', Rect: [0, 0, 9, 9], T: text('SECRET author'), Contents: text('Visible label') });
  const link = add({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 9, 9], A: { S: 'URI', URI: text('https://example.com') } });
  const attached = add({ Type: 'Annot', Subtype: 'FileAttachment', Rect: [0, 0, 9, 9], FS: file });
  page.node.set(N('Annots'), context.obj([note, highlight, label, link, attached]));
  // A tagged PDF can keep a second reference to an annotation.
  catalog.set(N('StructTreeRoot'), add({ Type: 'StructTreeRoot', K: { Type: 'OBJR', Obj: note } }));
  add({ Leftover: text('SECRET unused object') });
  return pdf;
}

const save = async (pdf) => Buffer.from(await pdf.save({ useObjectStreams: false }));

test('sanitizing removes private data from the file bytes', async () => {
  const pdf = await PDFDocument.load(await save(await createSample()));
  assert.match((await save(pdf)).toString('latin1'), /SECRET/);
  sanitizePdf(pdf);
  const output = await save(pdf);
  assert.doesNotMatch(output.toString('latin1'), /SECRET/);

  const info = (await PDFDocument.load(output, { updateMetadata: false }));
  assert.equal(info.getTitle(), undefined);
  assert.equal(info.getProducer(), 'PdfFlow');
});

test('sanitizing keeps page content, links and visible annotations', async () => {
  const pdf = await PDFDocument.load(await save(await createSample()));
  const [page] = pdf.getPages();
  const before = page.node.Contents().toString();
  sanitizePdf(pdf);
  const [result] = (await PDFDocument.load(await save(pdf))).getPages();
  assert.equal(result.node.Contents().toString(), before);
  const annotations = result.node.Annots().asArray().map((ref) => result.node.context.lookup(ref));
  assert.deepEqual(annotations.map((item) => item.get(N('Subtype')).toString()), ['/Highlight', '/FreeText', '/Link']);
  assert.equal(annotations[1].get(N('Contents')).asString(), 'Visible label');
  assert.equal(annotations[2].lookup(N('A')).get(N('URI')).asString(), 'https://example.com');
});

test('sanitizing keeps resources whose names match metadata keys', async () => {
  const pdf = await createSample();
  const [page] = pdf.getPages();
  const fonts = page.node.Resources().lookup(N('Font'));
  const [font] = fonts.values();
  for (const name of ['Metadata', 'AF', 'EF', 'AA', 'PieceInfo', 'JS']) fonts.set(N(name), font);
  const count = fonts.keys().length;
  sanitizePdf(pdf);
  const [result] = (await PDFDocument.load(await save(pdf))).getPages();
  const kept = result.node.Resources().lookup(N('Font'));
  assert.equal(kept.keys().length, count);
  assert.ok(result.node.context.lookup(kept.get(N('Metadata'))));
});

test('sanitizing works after flattening a form', async () => {
  const pdf = await PDFDocument.create();
  const field = pdf.getForm().createTextField('SECRET field name');
  field.setText('Ann');
  field.addToPage(pdf.addPage([300, 300]), { x: 20, y: 20, width: 100, height: 20 });
  const loaded = await PDFDocument.load(await save(pdf));
  loaded.getForm().flatten();
  sanitizePdf(loaded);
  const output = await save(loaded);
  assert.doesNotMatch(output.toString('latin1'), /SECRET/);
  const result = await PDFDocument.load(output);
  assert.equal(result.getPages()[0].node.Annots().size(), 0);
  assert.equal(result.getForm().getFields().length, 0);
});
