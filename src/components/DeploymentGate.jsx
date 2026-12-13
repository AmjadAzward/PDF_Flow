import React, { useEffect, useState } from 'react';
import { verificationUrl } from '../../licensing/online.mjs';
import { Button } from '@/components/ui/button';

export default function DeploymentGate({ certificate, children }) {
  const [state, setState] = useState('checking');
  const [attempt, setAttempt] = useState(0);
  const matches = certificate.host === window.location.hostname;

  useEffect(() => {
    if (!matches) return;
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch(verificationUrl(certificate), {
          cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
          redirect: 'error', signal: AbortSignal.timeout(10000),
        });
        const data = res.ok ? await res.json() : null;
        if (!cancelled) setState(data?.id === certificate.id && data.host === certificate.host &&
          Date.parse(data.expires_at) > Date.now() ? 'valid' : 'blocked');
      } catch {
        if (!cancelled) setState('blocked');
      }
    };
    check();
    return () => { cancelled = true; };
  }, [attempt, certificate, matches]);

  if (matches && state === 'valid') return children;
  return <main className="grid min-h-screen place-content-center gap-4 p-6 text-center">
    {!matches ? <p role="alert">This build is registered to {certificate.host}.</p>
      : state === 'checking' ? <p role="status">Checking deployment license…</p>
      : <><p role="alert">Could not verify this deployment. Check your connection or contact the site owner.</p>
        <Button onClick={() => { setState('checking'); setAttempt(value => value + 1); }}>Try again</Button></>}
  </main>;
}
