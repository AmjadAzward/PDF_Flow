import { withTextMetrics } from './elements';

const mapElements = (pages, pageId, fn) =>
  pages.map((p) => (p.id === pageId ? { ...p, elements: fn(p.elements) } : p));

const normalize = (el) => (el.type === 'text' ? withTextMetrics(el) : el);

export const addElement = (pages, pageId, el) => mapElements(pages, pageId, (els) => [...els, el]);

export const updateElement = (pages, pageId, id, patch) =>
  mapElements(pages, pageId, (els) => els.map((e) => (e.id === id ? normalize({ ...e, ...patch }) : e)));

export const removeElement = (pages, pageId, id) =>
  mapElements(pages, pageId, (els) => els.filter((e) => e.id !== id));