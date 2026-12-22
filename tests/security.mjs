import { createServer } from 'vite';
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import assert from 'node:assert/strict';

const server = await createServer({
  server: { host: '127.0.0.1', port: 5198, strictPort: true },
  plugins: [{
    name: 'isolated-test-auth',
    enforce: 'pre',
    transform(_, id) {
      if (id.endsWith('/src/api/supabaseClient.js')) return `
        export const isSupabaseConfigured = false;
        export const supabase = { auth: {
          async getSession() { return {data:{session: window.testUser ? {user:{id:window.testUser}} : null}}; },
          onAuthStateChange() { return {data:{subscription:{unsubscribe(){}}}}; }
        }};
      `;
    },
  }],
});
await server.listen();
const browser = await chromium.launch();
try {
  const pdf = await PDFDocument.create();
  const src = pdf.addPage([300, 300]);
  src.drawText('SECRET', { x: 30, y: 240, size: 20 });
  src.drawText('Visible', { x: 30, y: 140, size: 20 });
  pdf.setTitle('Original secret title');
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:5198/');
  const results = await page.evaluate(async raw => {
    const bytes = Uint8Array.from(raw);
    const { buildPdf } = await import('/src/lib/pdf/exportPdf.js');
    const { loadPdfJs } = await import('/src/lib/pdf/pdfjs.js');
    const { createRedaction } = await import('/src/lib/pdf/elements.js');
    const { runAdvancedTool } = await import('/src/lib/pdf/advancedTools.js');
    const store = await import('/src/lib/pdf/documentStore.js');
    const source = { id: 'one', bytes };
    const mark = createRedaction({ x: 15, y: 20 }, { x: 160, y: 80 }, { fill: '#000000' });
    const docPage = { srcId: 'one', index: 0, w: 300, h: 300, elements: [mark], rotation: 0 };
    const redacted = await buildPdf([source], [docPage]);
    const file = new File([bytes], 'sample.pdf');
    const search = await runAdvancedTool('smart-redact', [file], { term: 'secret' });
    const checks = [];
    for (const data of [redacted, search.data]) {
      const doc = await loadPdfJs(data);
      const sheet = await doc.getPage(1);
      const viewport = sheet.getViewport({ scale: 1 });
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 300;
      const ctx = canvas.getContext('2d');
      await sheet.render({ canvasContext: ctx, viewport }).promise;
      const pixels = ctx.getImageData(25, 135, 100, 35).data;
      checks.push({
        text: (await sheet.getTextContent()).items.length,
        black: ctx.getImageData(45, 51, 1, 1).data[0] < 10,
        visible: pixels.some((value, i) => i % 4 === 0 && value < 80),
        titleRemoved: (await doc.getMetadata()).info.Title !== 'Original secret title',
      });
      await doc.loadingTask.destroy();
    }
    window.testUser = 'alice';
    const id = await store.createDocument('confidential.pdf', [source]);
    await store.saveDocumentDraft(id, [docPage]);
    window.testUser = 'bob';
    const other = await store.getDocument(id);
    const list = await store.listDocumentDrafts();
    await store.clearDocumentDrafts();
    window.testUser = 'alice';
    const own = await store.listDocumentDrafts();
    return { checks, other, list, count: own.length };
  }, [...await pdf.save()]);
  assert.deepEqual(results.checks, Array(2).fill({ text: 0, black: true, visible: true, titleRemoved: true }));
  assert.equal(results.other, null);
  assert.equal(results.list.length, 0);
  assert.equal(results.count, 1);
  console.log('Both redaction exports and account separation passed.');
} finally {
  await browser.close();
  await server.close();
}
