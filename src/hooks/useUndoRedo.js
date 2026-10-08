import { useCallback, useRef, useState } from 'react';

const LIMIT = 100;
const apply = (u, p) => (typeof u === 'function' ? u(p) : u);

// History with support for "transient" updates (drags, sliders, typing)
// that collapse into a single undo step once committed.
export default function useUndoRedo(initial) {
  const [state, setState] = useState({ past: [], present: initial, future: [] });
  const presentRef = useRef(state.present);
  presentRef.current = state.present;
  const txnRef = useRef(null);

  const set = useCallback((u) => {
    const base = txnRef.current;
    txnRef.current = null;
    setState((s) => {
      const next = apply(u, s.present);
      if (next === s.present && !base) return s;
      return { past: [...s.past, base ?? s.present].slice(-LIMIT), present: next, future: [] };
    });
  }, []);

  const setTransient = useCallback((u) => {
    if (!txnRef.current) txnRef.current = presentRef.current;
    setState((s) => ({ ...s, present: apply(u, s.present) }));
  }, []);

  const commit = useCallback(() => {
    const base = txnRef.current;
    if (!base) return;
    txnRef.current = null;
    setState((s) => (s.present === base ? s : { past: [...s.past, base].slice(-LIMIT), present: s.present, future: [] }));
  }, []);

  const undo = useCallback(() => {
    commit();
    setState((s) => (s.past.length
      ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] }
      : s));
  }, [commit]);

  const redo = useCallback(() => {
    commit();
    setState((s) => (s.future.length
      ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) }
      : s));
  }, [commit]);

  const reset = useCallback((value) => {
    txnRef.current = null;
    setState({ past: [], present: value, future: [] });
  }, []);

  return {
    present: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    set, setTransient, commit, undo, redo, reset,
  };
}