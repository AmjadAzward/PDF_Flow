import React, { useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const date = value => new Date(value).toLocaleString();

export default function LicenseManager({ onChange }) {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [secret, setSecret] = useState(null);
  const [host, setHost] = useState('');
  const [expiry, setExpiry] = useState('');
  const [editing, setEditing] = useState(null);

  async function run(action, payload = {}) {
    setBusy(true);
    setError('');
    try {
      const { data, error: failure } = await supabase.functions.invoke('deployment-licenses', {
        body: { action, ...payload },
      });
      if (failure) {
        const detail = await failure.context?.json?.().catch(() => null);
        throw new Error(detail?.error || failure.message);
      }
      if (action === 'list') setRows(data.licenses);
      else if (action === 'issue') {
        setSecret({ host: data.license.host, key: data.key });
        setRows(old => [data.license, ...old]);
        setHost('');
      } else setRows(old => old.map(row => row.id === data.license.id ? data.license : row));
      if (action !== 'list') onChange();
      setEditing(null);
      setExpiry('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <details className="my-6 rounded-2xl border bg-card p-5"
    onToggle={event => { if (event.currentTarget.open) run('list'); }}>
    <summary className="cursor-pointer font-semibold">Deployment licenses</summary>
    <p className="mt-2 text-sm text-muted-foreground">Register one hostname per key. Dates use your local time.</p>
    {secret && <div className="my-4 space-y-2 rounded-xl border p-4" role="status">
      <p>Save the key for {secret.host} now. It cannot be retrieved later.</p>
      <Input readOnly aria-label="New deployment key" value={secret.key} onFocus={e => e.target.select()} />
      <Button variant="outline" onClick={() => setSecret(null)}>I saved the key</Button>
    </div>}
    {error && <p className="my-3 text-destructive" role="alert">{error}</p>}
    <form className="my-4 flex flex-wrap items-end gap-3" onSubmit={event => {
      event.preventDefault();
      const expires_at = new Date(expiry).toISOString();
      run(editing ? 'renew' : 'issue', editing ? { id: editing.id, expires_at } : { host, expires_at });
    }}>
      <label>Hostname<Input required disabled={busy || !!editing} placeholder="pdf.example.com"
        value={editing?.host ?? host} onChange={e => setHost(e.target.value)} /></label>
      <label>Expires<Input required type="datetime-local" disabled={busy} value={expiry} onChange={e => setExpiry(e.target.value)} /></label>
      <Button disabled={busy || (!!secret && !editing)}>{editing ? 'Save expiry' : 'Issue key'}</Button>
      {editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setExpiry(''); }}>Cancel</Button>}
      <Button type="button" variant="outline" disabled={busy} onClick={() => run('list')}>Refresh</Button>
    </form>
    {rows.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-4">
      <div className="min-w-0 break-all">
        <strong>{row.host}</strong> · {row.status === 'active' && Date.parse(row.expires_at) <= Date.now() ? 'expired' : row.status}
        <p className="text-sm text-muted-foreground">Expires {date(row.expires_at)} · Build authorizations {row.builds}
          {row.last_build_at && ' · Last authorized ' + date(row.last_build_at)}</p>
        <small>{row.id}</small>
      </div>
      {row.status !== 'revoked' && <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => { setEditing(row); setExpiry(''); }}>Change expiry</Button>
        <Button variant="outline" disabled={busy} onClick={() => run(row.status === 'paused' ? 'activate' : 'pause', { id: row.id })}>
          {row.status === 'paused' ? 'Activate' : 'Pause'}</Button>
        <Button variant="destructive" disabled={busy} onClick={() => {
          if (window.confirm('Permanently revoke the key for ' + row.host + '?')) run('revoke', { id: row.id });
        }}>Revoke</Button>
      </div>}
    </article>)}
  </details>;
}
