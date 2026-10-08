import { uid } from './utils';

const norm = (a) => ((a % 360) + 360) % 360;

export const createPage = ({ srcId = null, index = 0, w, h }) => ({
  id: uid(), srcId, index, w, h, rotation: 0, elements: [],
});

export const rotatePage = (pages, id, delta) =>
  pages.map((p) => (p.id === id ? { ...p, rotation: norm(p.rotation + delta) } : p));

export const deletePage = (pages, id) => (pages.length > 1 ? pages.filter((p) => p.id !== id) : pages);

export function duplicatePage(pages, id) {
  const i = pages.findIndex((p) => p.id === id);
  const src = pages[i];
  const copy = { ...src, id: uid(), elements: src.elements.map((e) => ({ ...e, id: uid() })) };
  return [...pages.slice(0, i + 1), copy, ...pages.slice(i + 1)];
}

export function movePage(pages, from, to) {
  const next = [...pages];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function insertAfter(pages, afterId, newPages) {
  const i = pages.findIndex((p) => p.id === afterId);
  return [...pages.slice(0, i + 1), ...newPages, ...pages.slice(i + 1)];
}

export const createBlankLike = (ref) => createPage({ w: ref.rotation % 180 ? ref.h : ref.w, h: ref.rotation % 180 ? ref.w : ref.h });