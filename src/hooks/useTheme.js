import { useState } from 'react';

const THEME_KEY = 'pdf-flow-theme';

export default function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem(THEME_KEY, next ? 'dark' : 'light'); } catch {}
    setDark(next);
  };
  return { dark, toggle };
}