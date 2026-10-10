import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

export default function AccessGate() {
  const location = useLocation();
  const { isAuthenticated, isLoadingAuth, configured } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  if (!configured) return <Navigate to="/login" replace state={{ setupRequired: true }} />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

export function AdminGate() {
  const { isAuthenticated, isLoadingAuth, isAdmin } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  return isAuthenticated && isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
