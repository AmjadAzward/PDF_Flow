import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import AccessGate, { AdminGate } from '@/components/AccessGate';
import ScrollToTop from '@/components/ScrollToTop';
import PageNotFound from '@/lib/PageNotFound';
import Login from '@/pages/Login';
import SiteFooter from '@/components/common/SiteFooter';
import GlobalQuickTools from '@/components/common/GlobalQuickTools';
import CommandPalette from '@/components/common/CommandPalette';

const Home = lazy(() => import('@/pages/Home'));
const Editor = lazy(() => import('@/pages/Editor'));
const Merge = lazy(() => import('@/pages/Merge'));
const Split = lazy(() => import('@/pages/Split'));
const Compress = lazy(() => import('@/pages/Compress'));
const Watermark = lazy(() => import('@/pages/Watermark'));
const PageNumbers = lazy(() => import('@/pages/PageNumbers'));
const Rotate = lazy(() => import('@/pages/Rotate'));
const ImagesToPdf = lazy(() => import('@/pages/ImagesToPdf'));
const ScanToPdf = lazy(() => import('@/pages/ScanToPdf'));
const PageSelection = lazy(() => import('@/pages/PageSelection'));
const Reorder = lazy(() => import('@/pages/Reorder'));
const Protect = lazy(() => import('@/pages/Protect'));
const AdvancedTool = lazy(() => import('@/pages/AdvancedTool'));
const VisualDiff = lazy(() => import('@/pages/VisualDiff'));
const MarkdownToPdf = lazy(() => import('@/pages/MarkdownToPdf'));
const BookmarksEditor = lazy(() => import('@/pages/BookmarksEditor'));
const Admin = lazy(() => import('@/pages/Admin'));
const Profile = lazy(() => import('@/pages/Profile'));
const Drafts = lazy(() => import('@/pages/Drafts'));

const pageTitles = {
  '/': 'Private PDF Tools', '/login': 'Log In',
  '/merge': 'Merge PDFs', '/split': 'Split PDF', '/compress': 'Compress PDF',
  '/watermark': 'Watermark PDF', '/page-numbers': 'Add Page Numbers', '/rotate': 'Rotate PDF',
  '/images-to-pdf': 'Images to PDF', '/scan-to-pdf': 'Scan to PDF',
  '/extract-pages': 'Extract Pages', '/delete-pages': 'Delete Pages',
  '/reorder-pages': 'Reorder Pages', '/protect': 'Protect PDF',
  '/profile': 'My Profile', '/drafts': 'Recent Drafts', '/admin': 'User Management',
};

function BrowserTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const toolName = pathname.startsWith('/tools/')
      ? pathname.split('/').pop().split('-').map((word) => word.toUpperCase() === 'PDF' ? 'PDF' : word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
      : null;
    const title = pageTitles[pathname] || toolName || (pathname.startsWith('/editor/') ? 'PDF Editor' : 'Page Not Found');
    document.title = `${title} | PdfFlow`;
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BrowserTitle />
        <ScrollToTop />
        <Suspense fallback={<div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>}><Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/editor/:fileId" element={<Editor />} />
          <Route path="/merge" element={<Merge />} /><Route path="/split" element={<Split />} /><Route path="/compress" element={<Compress />} />
          <Route path="/watermark" element={<Watermark />} /><Route path="/page-numbers" element={<PageNumbers />} /><Route path="/rotate" element={<Rotate />} />
          <Route path="/images-to-pdf" element={<ImagesToPdf />} /><Route path="/scan-to-pdf" element={<ScanToPdf />} />
          <Route path="/extract-pages" element={<PageSelection mode="extract" />} /><Route path="/delete-pages" element={<PageSelection mode="delete" />} />
          <Route path="/reorder-pages" element={<Reorder />} /><Route path="/protect" element={<Protect />} />
          <Route path="/tools/visual-diff" element={<VisualDiff />} />
          <Route path="/tools/markdown-to-pdf" element={<MarkdownToPdf />} />
          <Route path="/tools/bookmarks" element={<BookmarksEditor />} />
          <Route path="/tools/:toolId" element={<AdvancedTool />} />
          <Route path="/drafts" element={<Drafts />} />
          <Route element={<AccessGate />}>
            <Route path="/profile" element={<Profile />} />
            <Route element={<AdminGate />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes></Suspense>
        <GlobalQuickTools />
        <SiteFooter />
        <CommandPalette />
      </AuthProvider>
    </BrowserRouter>
  );
}
