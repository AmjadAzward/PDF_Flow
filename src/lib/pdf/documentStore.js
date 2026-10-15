import { uid } from './utils';

const DB_NAME = 'pdfflow-drafts';
const STORE_NAME = 'documents';
const MAX_DRAFT_AGE = 7 * 24 * 60 * 60 * 1000;

function openDraftDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(mode, run) {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const request = run(transaction.objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => db.close();
  });
}

// Hot state remains in memory; IndexedDB provides private, local crash recovery.
const documents = new Map();

export function createDocument(name, sources) {
  const id = uid();
  const document = { id, name, sources, pages: null, updatedAt: Date.now() };
  documents.set(id, document);
  void withStore('readwrite', (store) => store.put(document)).catch(console.error);
  return id;
}

export async function getDocument(id) {
  if (documents.has(id)) return documents.get(id);
  const document = await withStore('readonly', (store) => store.get(id));
  if (!document || Date.now() - document.updatedAt > MAX_DRAFT_AGE) {
    if (document) await removeDocument(id);
    return null;
  }
  documents.set(id, document);
  return document;
}

export async function saveDocumentDraft(id, pages, sources) {
  const current = documents.get(id) || await getDocument(id);
  if (!current) return;
  const document = { ...current, sources: sources || current.sources, pages, updatedAt: Date.now() };
  documents.set(id, document);
  await withStore('readwrite', (store) => store.put(document));
}

export async function removeDocument(id) {
  documents.delete(id);
  await withStore('readwrite', (store) => store.delete(id));
}
