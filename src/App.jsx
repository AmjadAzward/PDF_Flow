import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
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
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import OAuthConsent from '@/pages/OAuthConsent';
import SiteFooter from '@/components/common/SiteFooter';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/editor/:fileId" element={<Editor />} />
          <Route path="/merge" element={<Merge />} />
          <Route path="/split" element={<Split />} />
          <Route path="/compress" element={<Compress />} />
          <Route path="/watermark" element={<Watermark />} />
          <Route path="/page-numbers" element={<PageNumbers />} />
          <Route path="/rotate" element={<Rotate />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/oauth-consent" element={<OAuthConsent />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
        <SiteFooter />
      </AuthProvider>
    </BrowserRouter>
  );
}
