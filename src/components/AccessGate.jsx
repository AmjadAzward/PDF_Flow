import React from 'react';
import AdminMfa from './AdminMfa';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { accountAccessError } from '@/lib/accountAccess';
import { Button } from '@/components/ui/button';

export default function AccessGate() {
  const location = useLocation();
  const { isAuthenticated, isLoadingAuth, configured, profile, logout, deviceAccessError } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  if (!configured) return <Navigate to="/login" replace state={{ setupRequired: true }} />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  const accessError = deviceAccessError || accountAccessError(profile);
  if (accessError) return <div className="grid min-h-screen place-items-center px-5"><div className="max-w-md rounded-3xl border bg-card p-8 text-center"><h1 className="text-2xl font-semibold">Account unavailable</h1><p className="mt-3 text-muted-foreground">{accessError}</p><Button className="mt-6" onClick={async () => { await logout(); window.location.href = '/login'; }}>Return to login</Button></div></div>;
  return <Outlet />;
}

export function AdminGate() {
  const { isAuthenticated, isLoadingAuth, isAdmin } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  return isAuthenticated && isAdmin ? <AdminMfa /> : <Navigate to="/" replace />;
}
