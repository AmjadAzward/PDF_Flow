import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import AccessGate, { AdminGate } from '@/components/AccessGate';
import ScrollToTop from '@/components/ScrollToTop';
import PageNotFound from '@/lib/PageNotFound';
import Home from '@/pages/Home';
import Editor from '@/pages/Editor';
import Merge from '@/pages/Merge';
import Split from '@/pages/Split';
import Compress from '@/pages/Compress';
import Watermark from '@/pages/Watermark';
import PageNumbers from '@/pages/PageNumbers';
import Rotate from '@/pages/Rotate';
import ImagesToPdf from '@/pages/ImagesToPdf';
import PageSelection from '@/pages/PageSelection';
import Reorder from '@/pages/Reorder';
import Protect from '@/pages/Protect';
import AdvancedTool from '@/pages/AdvancedTool';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Admin from '@/pages/Admin';
import Profile from '@/pages/Profile';
import SiteFooter from '@/components/common/SiteFooter';
import GlobalQuickTools from '@/components/common/GlobalQuickTools';

const pageTitles = {
  '/': 'Free & Private PDF Tools', '/login': 'Log In', '/register': 'Create Account',
  '/forgot-password': 'Forgot Password', '/reset-password': 'Reset Password',
  '/merge': 'Merge PDFs', '/split': 'Split PDF', '/compress': 'Compress PDF',
  '/watermark': 'Watermark PDF', '/page-numbers': 'Add Page Numbers', '/rotate': 'Rotate PDF',
  '/images-to-pdf': 'Images to PDF', '/scan-to-pdf': 'Scan to PDF',
  '/extract-pages': 'Extract Pages', '/delete-pages': 'Delete Pages',
  '/reorder-pages': 'Reorder Pages', '/protect': 'Protect PDF',
  '/profile': 'My Profile', '/admin': 'User Management',
};

function BrowserTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const toolName = pathname.startsWith('/tools/')
      ? pathname.split('/').pop().split('-').map((word) => word.toUpperCase() === 'PDF' ? 'PDF' : word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
      : null;
    const title = pageTitles[pathname] || toolName || (pathname.startsWith('/editor/') ? 'PDF Editor' : 'Page Not Found');
    document.title = `${title} - PdfFlow`;
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <BrowserTitle />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<AccessGate />}>
            <Route path="/editor/:fileId" element={<Editor />} />
            <Route path="/merge" element={<Merge />} /><Route path="/split" element={<Split />} /><Route path="/compress" element={<Compress />} />
            <Route path="/watermark" element={<Watermark />} /><Route path="/page-numbers" element={<PageNumbers />} /><Route path="/rotate" element={<Rotate />} />
            <Route path="/images-to-pdf" element={<ImagesToPdf />} /><Route path="/scan-to-pdf" element={<ImagesToPdf scanMode />} />
            <Route path="/extract-pages" element={<PageSelection mode="extract" />} /><Route path="/delete-pages" element={<PageSelection mode="delete" />} />
            <Route path="/reorder-pages" element={<Reorder />} /><Route path="/protect" element={<Protect />} /><Route path="/tools/:toolId" element={<AdvancedTool />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route element={<AdminGate />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
        <GlobalQuickTools />
        <SiteFooter />
      </AuthProvider>
    </BrowserRouter>
  );
}
