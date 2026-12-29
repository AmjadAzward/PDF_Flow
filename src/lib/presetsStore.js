import { privateMode } from '@/lib/pdf/documentStore';
import { uid } from '@/lib/pdf/utils';

const DB_NAME = 'pdfflow-presets';
const SIG_STORE = 'signatures';
const WM_STORE = 'watermarks';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SIG_STORE)) db.createObjectStore(SIG_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(WM_STORE)) db.createObjectStore(WM_STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function runTx(storeName, mode, action) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      tx.onabort = () => reject(tx.error || new Error('Preset transaction aborted'));
      const req = action(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(req?.result);
    });
  } finally {
    db.close();
  }
}

export async function listSavedSignatures() {
  if (privateMode()) return [];
  try {
    const items = (await runTx(SIG_STORE, 'readonly', (s) => s.getAll())) || [];
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveSignaturePreset({ name, src, w, h }) {
  if (privateMode()) throw new Error('Disabled in private mode.');
  const item = { id: uid(), name: name || 'Saved signature', src, w, h, createdAt: Date.now() };
  await runTx(SIG_STORE, 'readwrite', (s) => s.put(item));
  return item;
}

export async function deleteSignaturePreset(id) {
  if (privateMode()) return;
  await runTx(SIG_STORE, 'readwrite', (s) => s.delete(id));
}

export async function listWatermarkPresets() {
  if (privateMode()) return [];
  try {
    const items = (await runTx(WM_STORE, 'readonly', (s) => s.getAll())) || [];
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveWatermarkPreset(preset) {
  if (privateMode()) throw new Error('Disabled in private mode.');
  const item = { id: uid(), ...preset, createdAt: Date.now() };
  await runTx(WM_STORE, 'readwrite', (s) => s.put(item));
  return item;
}

export async function deleteWatermarkPreset(id) {
  if (privateMode()) return;
  await runTx(WM_STORE, 'readwrite', (s) => s.delete(id));
}
