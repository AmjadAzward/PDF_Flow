import { supabase } from '@/api/supabaseClient';
import { uid } from './utils';

export const privateMode = () => sessionStorage.getItem('pdf-flow-private') === '1';

async function scope() {
  const result = supabase && await supabase.auth.getSession();
  if (result?.error) throw result.error;
  const user = result?.data.session?.user;
  const name = user ? 'pdfflow-account-' + user.id : 'pdfflow-guest-drafts';
  return privateMode() ? 'memory:' + name : name;
}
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

function openDraftDb(database) {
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

async function transaction(database, mode, run) {
  const db = await openDraftDb(database);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NAME, META_STORE_NAME], mode);
      tx.onabort = () => reject(tx.error || new Error('Draft transaction cancelled'));
      const request = run(tx.objectStore(STORE_NAME), tx.objectStore(META_STORE_NAME));
      tx.oncomplete = () => resolve(request?.result);
    });
  } finally {
    db.close();
  }
}

const documents = new Map();
const cacheKey = (database, id) => database + ':' + id;

async function store(database, document) {
  documents.set(cacheKey(database, document.id), document);
  if (database.startsWith('memory:')) return;
  await transaction(database, 'readwrite', (docs, meta) => {
    docs.put(document);
    meta.put(toMetadata(document));
  });
}

export async function createDocument(name, sources) {
  const database = await scope();
  const id = uid();
  const doc = { id, name, sources, pages: null, updatedAt: Date.now() };
  // Keep editing possible when the browser denies persistent storage.
  void store(database, doc).catch(() => {});
  return id;
}

export async function getDocument(id) {
  const database = await scope();
  const key = cacheKey(database, id);
  const cached = documents.get(key);
  if (database.startsWith('memory:')) return cached ?? null;
  const doc = cached || await transaction(database, 'readonly', docs => docs.get(id));
  if (!doc || Date.now() - doc.updatedAt > MAX_DRAFT_AGE) {
    if (doc) await removeFrom(database, id);
    return null;
  }
  documents.set(key, doc);
  return doc;
}

export async function saveDocumentDraft(id, pages, sources) {
  const database = await scope();
  const current = documents.get(cacheKey(database, id));
  if (!current) throw new Error('The draft belongs to a different session.');
  await store(database, { ...current, sources: sources || current.sources, pages, updatedAt: Date.now() });
}

async function removeFrom(database, id) {
  documents.delete(cacheKey(database, id));
  if (database.startsWith('memory:')) return;
  await transaction(database, 'readwrite', (docs, meta) => {
    docs.delete(id);
    meta.delete(id);
  });
}

export async function removeDocument(id) {
  await removeFrom(await scope(), id);
}

export async function listDocumentDrafts() {
  const database = await scope();
  if (database.startsWith('memory:')) return [];
  const metadata = await transaction(database, 'readonly', (_, meta) => meta.getAll());
  const active = [];
  for (const draft of metadata) {
    if (Date.now() - draft.updatedAt > MAX_DRAFT_AGE) await removeFrom(database, draft.id);
    else active.push(draft);
  }
  return active.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function clearDocumentDrafts() {
  const database = await scope();
  for (const key of documents.keys()) {
    if (key.startsWith(database + ':')) documents.delete(key);
  }
  if (database.startsWith('memory:')) return;
  await transaction(database, 'readwrite', (docs, meta) => {
    docs.clear();
    meta.clear();
  });
}
