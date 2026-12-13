import { supabase } from '@/api/supabaseClient';
import { uid } from './utils';

const DB_NAME = 'pdfflow-drafts';
const STORE_NAME = 'documents';
const META_STORE_NAME = 'draft-metadata';
const MAX_DRAFT_AGE = 7 * 24 * 60 * 60 * 1000;

const toMetadata = (document) => ({
  id: document.id,
  name: document.name,
  updatedAt: document.updatedAt,
  size: document.sources?.reduce((total, source) => total + (source.size || source.bytes?.byteLength || 0), 0) || 0,
  pageCount: document.pages?.length || document.sources?.reduce((total, source) => total + (source.pageCount || 0), 0) || 0,
});

async function openDraftDb() {
  // Keep pre-existing signed-in drafts out of the public workspace.
  const session = supabase && (await supabase.auth.getSession()).data.session;
  const database = session ? DB_NAME : 'pdfflow-guest-drafts';
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      const documentsStore = db.objectStoreNames.contains(STORE_NAME)
        ? request.transaction.objectStore(STORE_NAME)
        : db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      const metadataStore = db.objectStoreNames.contains(META_STORE_NAME)
        ? request.transaction.objectStore(META_STORE_NAME)
        : db.createObjectStore(META_STORE_NAME, { keyPath: 'id' });
      documentsStore.openCursor().onsuccess = (event) => {
        const cursor = event.target.result;
        if (!cursor) return;
        metadataStore.put(toMetadata(cursor.value));
        cursor.continue();
      };
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(mode, run, storeName = STORE_NAME) {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = run(transaction.objectStore(storeName));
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
  void withStore('readwrite', (store) => store.put(toMetadata(document)), META_STORE_NAME).catch(console.error);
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
  await withStore('readwrite', (store) => store.put(toMetadata(document)), META_STORE_NAME);
}

export async function removeDocument(id) {
  documents.delete(id);
  await withStore('readwrite', (store) => store.delete(id));
  await withStore('readwrite', (store) => store.delete(id), META_STORE_NAME);
}

export async function listDocumentDrafts() {
  const metadata = await withStore('readonly', (store) => store.getAll(), META_STORE_NAME) || [];
  const active = [];
  for (const draft of metadata) {
    if (Date.now() - draft.updatedAt > MAX_DRAFT_AGE) await removeDocument(draft.id);
    else active.push(draft);
  }
  return active.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function clearDocumentDrafts() {
  documents.clear();
  await withStore('readwrite', (store) => store.clear());
  await withStore('readwrite', (store) => store.clear(), META_STORE_NAME);
}
