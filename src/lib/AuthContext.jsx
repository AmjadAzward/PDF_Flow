import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/api/supabaseClient';
import { verifyDeviceAccess } from '@/lib/deviceAccess';

const AuthContext = createContext(null);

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
    checkUserAuth();
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadProfile(nextSession?.user).catch(() => setProfile(null));
      setIsLoadingAuth(false);
    });
    return () => data.subscription.unsubscribe();
  }, [checkUserAuth, loadProfile]);

  const logout = useCallback(async () => { await supabase?.auth.signOut(); setSession(null); setProfile(null); setDeviceAccessError(null); }, []);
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
