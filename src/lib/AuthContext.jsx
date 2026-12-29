import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/api/supabaseClient';
import { verifyDeviceAccess } from '@/lib/deviceAccess';

const AuthContext = createContext(null);
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const LAST_ACTIVITY_KEY = 'pdfflow_last_activity';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [deviceAccessError, setDeviceAccessError] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const loadProfile = useCallback(async (user) => {
    if (!supabase || !user) { setProfile(null); setDeviceAccessError(null); return; }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (error) throw error;
    setProfile(data);
    if (data.role === 'admin') setDeviceAccessError(null);
    else {
      try { await verifyDeviceAccess(); setDeviceAccessError(null); }
      catch (deviceError) { setDeviceAccessError(deviceError.message); }
    }
  }, []);

  const checkUserAuth = useCallback(async () => {
    if (!supabase) { setIsLoadingAuth(false); return; }
    setIsLoadingAuth(true);
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    try { await loadProfile(data.session?.user); } catch { setProfile(null); }
    setIsLoadingAuth(false);
  }, [loadProfile]);

  useEffect(() => {
    let active = true;
    let pendingTimer;
    checkUserAuth();
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      // checkUserAuth owns the initial session until its profile is ready.
      if (event === 'INITIAL_SESSION') return;
      setSession(nextSession);
      if (event === 'TOKEN_REFRESHED') return;
      setIsLoadingAuth(true);
      // Defer Supabase queries outside the auth callback to avoid JS v2 lock deadlocks.
      window.clearTimeout(pendingTimer);
      pendingTimer = window.setTimeout(() => {
        loadProfile(nextSession?.user)
          .catch(() => { if (active) setProfile(null); })
          .finally(() => { if (active) setIsLoadingAuth(false); });
      }, 0);
    });
    return () => {
      active = false;
      window.clearTimeout(pendingTimer);
      data.subscription.unsubscribe();
    };
  }, [checkUserAuth, loadProfile]);

  const logout = useCallback(async () => { await supabase?.auth.signOut(); setSession(null); setProfile(null); setDeviceAccessError(null); }, []);
  useEffect(() => {
    if (!session) { window.sessionStorage.removeItem(LAST_ACTIVITY_KEY); return undefined; }
    if (!window.sessionStorage.getItem(LAST_ACTIVITY_KEY)) window.sessionStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    let expiring = false;
    const expire = async () => {
      if (expiring) return;
      expiring = true;
      await logout();
      window.location.href = '/login?reason=idle';
    };
    const check = () => {
      const lastActivity = Number(window.sessionStorage.getItem(LAST_ACTIVITY_KEY) || Date.now());
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) expire();
    };
    const recordActivity = () => {
      const lastActivity = Number(window.sessionStorage.getItem(LAST_ACTIVITY_KEY) || Date.now());
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) expire();
      else window.sessionStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, recordActivity, { passive: true }));
    const interval = window.setInterval(check, 30_000);
    check();
    return () => {
      events.forEach((event) => window.removeEventListener(event, recordActivity));
      window.clearInterval(interval);
    };
  }, [logout, session]);
  const user = useMemo(() => session?.user ? { ...session.user, ...profile } : null, [session, profile]);

  return <AuthContext.Provider value={{
    user, profile, session, isAuthenticated: Boolean(session), isLoadingAuth,
    authChecked: !isLoadingAuth, configured: isSupabaseConfigured,
    isAdmin: profile?.role === 'admin', plan: 'pro', deviceAccessError,
    logout, checkUserAuth, refreshProfile: () => loadProfile(session?.user),
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within an AuthProvider');
  return value;
}
