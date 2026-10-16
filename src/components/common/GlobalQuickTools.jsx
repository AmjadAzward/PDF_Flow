import React from 'react';
import { useLocation } from 'react-router-dom';
import QuickTools from '@/components/home/QuickTools';

const hiddenPaths = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/oauth-consent', '/profile', '/drafts', '/admin'];

export default function GlobalQuickTools() {
  const { pathname } = useLocation();
  if (hiddenPaths.includes(pathname) || pathname.startsWith('/editor/')) return null;
  return <div className="mx-auto max-w-6xl px-5 pb-20"><QuickTools /></div>;
}
