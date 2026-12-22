import { useCallback, useEffect, useRef, useState } from 'react';
import useUndoRedo from './useUndoRedo';
import useDocumentLoader from './useDocumentLoader';
import * as P from '@/lib/pdf/pageOps';
import * as E from '@/lib/pdf/elementOps';
import { createImage, cloneElement, DEFAULT_TOOL_SETTINGS } from '@/lib/pdf/elements';
import { privateMode, saveDocumentDraft } from '@/lib/pdf/documentStore';

export default function usePDFEditor(docId) {
  const loader = useDocumentLoader(docId);
  const history = useUndoRedo([]);
  const pages = history.present;
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [tool, setToolState] = useState('select');
  const [toolSettings, setToolSettings] = useState(DEFAULT_TOOL_SETTINGS);
  const [draftStatus, setDraftStatus] = useState('saved');
  const { initialPages } = loader;
  const { reset } = history;

  useEffect(() => {
    if (!initialPages) return;
    reset(initialPages);
    setSelectedPageId(initialPages[0]?.id ?? null);
  }, [initialPages, reset]);

  const pendingSave = useRef(null);

  useEffect(() => {
    if (loader.status !== 'ready' || !pages.length) return undefined;
    setDraftStatus('saving');
    const save = () => {
      pendingSave.current = null;
      return saveDocumentDraft(docId, pages, loader.sources);
    };
    pendingSave.current = save;
    const timer = window.setTimeout(() => {
      save()
        .then(() => setDraftStatus('saved'))
        .catch(() => setDraftStatus('error'));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [docId, loader.status, loader.sources, pages]);

  // Leaving the editor right after an edit must not drop that edit.
  useEffect(() => () => { pendingSave.current?.().catch(() => {}); }, []);

  const currentIndex = Math.max(0, pages.findIndex((p) => p.id === selectedPageId));
  const currentPage = pages[currentIndex] || null;
  const pageId = currentPage?.id;
  const selectedElement = currentPage?.elements.find((e) => e.id === selectedElementId) || null;

  const select = useCallback((id) => {
    setSelectedElementId(id);
    if (!id) setEditingId(null);
  }, []);

  const setTool = useCallback((t) => {
    setToolState(t);
    if (t !== 'select') { setSelectedElementId(null); setEditingId(null); }
  }, []);

  const selectPage = (id) => { setSelectedPageId(id); setSelectedElementId(null); setEditingId(null); };

  const actions = {
    select,
    selectPage,
    setEditing: setEditingId,
    commit: history.commit,
    add: (el, { select: sel = true } = {}) => {
      history.set((ps) => E.addElement(ps, pageId, el));
      if (sel) setSelectedElementId(el.id);
    },
    addElements: (els, selectId) => {
      history.set((ps) => els.reduce((acc, el) => E.addElement(acc, pageId, el), ps));
      if (selectId) setSelectedElementId(selectId);
    },
    addImage: (type, src, w, h) => {
      const el = createImage(type, src, w, h, currentPage);
      history.set((ps) => E.addElement(ps, pageId, el));
      setToolState('select');
      setSelectedElementId(el.id);
    },
    update: (id, patch, { transient } = {}) => {
      const fn = (ps) => E.updateElement(ps, pageId, id, patch);
      if (transient) history.setTransient(fn); else history.set(fn);
    },
    remove: (id) => {
      history.set((ps) => E.removeElement(ps, pageId, id));
      setSelectedElementId((s) => (s === id ? null : s));
      setEditingId(null);
    },
    duplicate: (id) => {
      const el = currentPage?.elements.find((e) => e.id === id);
      if (!el) return;
      const copy = cloneElement(el);
      history.set((ps) => E.addElement(ps, pageId, copy));
      setSelectedElementId(copy.id);
    },
    rotatePage: (id, delta) => history.set((ps) => P.rotatePage(ps, id, delta)),
    deletePage: (id) => {
      if (pages.length <= 1) return;
      const i = pages.findIndex((p) => p.id === id);
      history.set((ps) => P.deletePage(ps, id));
      if (id === pageId) selectPage((pages[i + 1] || pages[i - 1]).id);
    },
    duplicatePage: (id) => history.set((ps) => P.duplicatePage(ps, id)),
    movePage: (from, to) => history.set((ps) => P.movePage(ps, from, to)),
    insertBlank: (afterId) => {
      const blank = P.createBlankLike(pages.find((p) => p.id === afterId));
      history.set((ps) => P.insertAfter(ps, afterId, [blank]));
      selectPage(blank.id);
    },
    applyToAllPages: (fn) => history.set((ps) => ps.map((p, i) => {
      const el = fn(p, i);
      return el ? { ...p, elements: [...p.elements, el] } : p;
    })),
    addPdfFiles: async (files) => {
      const newPages = await loader.addFiles(files);
      if (!newPages.length) return;
      history.set((ps) => [...ps, ...newPages]);
      selectPage(newPages[0].id);
    },
  };

  return {
    status: loader.status,
    errorMessage: loader.message,
    name: loader.name,
    sources: loader.sources,
    pdfDocs: loader.pdfDocs,
    pages,
    currentPage,
    currentIndex,
    selectedElement,
    selectedElementId,
    editingId,
    tool,
    setTool,
    toolSettings,
    draftStatus: privateMode() ? 'private' : draftStatus,
    recovered: loader.recovered,
    setToolSettings,
    history: { undo: history.undo, redo: history.redo, canUndo: history.canUndo, canRedo: history.canRedo },
    actions,
  };
}
