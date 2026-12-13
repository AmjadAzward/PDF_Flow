import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminMfa() {
  const { logout, session } = useAuth();
  const [step, setStep] = useState('loading');
  const [factor, setFactor] = useState(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function check() {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error) throw error;
      if (data.currentLevel === 'aal2') {
        if (!cancelled) setStep('ready');
        return;
      }
      const result = await supabase.auth.mfa.listFactors();
      if (result.error) throw result.error;
      if (cancelled) return;
      const verified = result.data.totp[0];
      setFactor(verified || null);
      setStep(verified ? 'verify' : 'setup');
    }
    check().catch(() => {
      if (!cancelled) setError('Could not check your authenticator. Reload to retry.');
    });
    return () => { cancelled = true; };
  }, [session.access_token]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (step === 'setup') {
        const { data, error } = await supabase.auth.mfa.enroll({
          factorType: 'totp', issuer: 'PDF Flow', friendlyName: 'PDF Flow ' + Date.now(),
        });
        if (error) throw error;
        setFactor(data);
        setStep('verify');
      } else {
        const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
        if (error) throw error;
        window.location.replace('/admin');
      }
    } catch (err) {
      setCode('');
      setError(err.message || 'Verification failed. Try a fresh code.');
    } finally {
      setBusy(false);
    }
  }

  if (step === 'ready') return <Outlet />;
  return <main className="grid min-h-screen place-items-center px-4">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-6">
      <h1 className="text-xl font-semibold">Admin verification</h1>
      {step === 'loading' && !error && <p role="status">Checking your session…</p>}
      {step === 'setup' && <p>Set up an authenticator app on your phone. Keep a secure backup of your authenticator.</p>}
      {factor?.totp && <>
        <p>Scan this private QR code with your authenticator. Do not share it.</p>
        <img className="mx-auto w-52 bg-white p-3" src={factor.totp.qr_code} alt="Authenticator enrollment QR code" />
        <details><summary>Manual setup key</summary><code className="break-all">{factor.totp.secret}</code></details>
      </>}
      {step === 'verify' && <label className="block">Six-digit authenticator code
        <Input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
          value={code} onChange={event => setCode(event.target.value)} />
      </label>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {step !== 'loading' && <Button className="w-full" disabled={busy}>{step === 'setup' ? 'Set up authenticator' : 'Verify code'}</Button>}
      <Button type="button" className="w-full" variant="outline" onClick={logout}>Sign out</Button>
    </form>
  </main>;
}
