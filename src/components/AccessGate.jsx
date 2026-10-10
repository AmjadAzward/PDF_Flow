import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { hasPlanAccess, requiredPlanForPath } from '@/lib/access';
import { Button } from '@/components/ui/button';

export default function AccessGate() {
  const location = useLocation();
  const { isAuthenticated, isLoadingAuth, configured, plan, isAdmin } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  if (!configured) return <Navigate to="/login" replace state={{ setupRequired: true }} />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!hasPlanAccess(plan, requiredPlanForPath(location.pathname), isAdmin)) return <div className="min-h-screen grid place-items-center px-5"><div className="max-w-md rounded-3xl border bg-card p-8 text-center"><LockKeyhole className="mx-auto h-10 w-10 text-primary" /><h1 className="mt-4 text-2xl font-semibold">Pro tool</h1><p className="mt-2 text-muted-foreground">Your Plus account cannot access this tool. Ask an administrator to upgrade your plan to Pro.</p><Button className="mt-6" onClick={() => history.back()}>Go back</Button></div></div>;
  return <Outlet />;
}

export function AdminGate() {
  const { isAuthenticated, isLoadingAuth, isAdmin } = useAuth();
  if (isLoadingAuth) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  return isAuthenticated && isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
