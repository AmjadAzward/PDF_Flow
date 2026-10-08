import { uid } from './utils';

// In-memory store: documents live only in this browser tab and are
// discarded when the tab closes. Nothing is uploaded anywhere.
const documents = new Map();

export function createDocument(name, sources) {
  const id = uid();
  documents.set(id, { id, name, sources });
  return id;
}

export function getDocument(id) {
  return documents.get(id) || null;
}

export function removeDocument(id) {
  documents.delete(id);
}