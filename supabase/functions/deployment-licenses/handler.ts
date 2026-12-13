import { hasSecondFactor } from '../_shared/assurance.ts';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
const deny = () => reply({ error: 'License unavailable for this hostname.' }, 403);
const fields = 'id,host,status,expires_at,created_at,builds,last_build_at';
const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const hash = async (key: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))));

function hostname(value: unknown) {
  if (typeof value !== 'string' || value.length > 253) return '';
  const host = value.trim().toLowerCase();
  return host.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ? host : '';
}

export async function handle(req: Request, db: SupabaseClient) {
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  try {
    // Public verification exposes only certificate details, never a build credential.
    if (req.method === 'GET') {
      const params = new URL(req.url).searchParams;
      const host = hostname(params.get('host'));
      const id = params.get('id');
      if (!host || !id || !/^[a-f0-9-]{36}$/.test(id)) return deny();
      const { data, error } = await db.from('deployment_licenses').select('id,host,expires_at')
        .eq('id', id).eq('host', host).eq('status', 'active')
        .gt('expires_at', new Date().toISOString()).maybeSingle();
      if (error) throw error;
      return data ? reply(data) : deny();
    }
    if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
    const body = await req.json().catch(() => null);
    if (!body || typeof body.action !== 'string') return reply({ error: 'Invalid request' }, 400);
    const host = hostname(body.host);
    if (body.action === 'build') {
      if (!host || typeof body.key !== 'string' || !/^pdf_[0-9a-f]{64}$/.test(body.key)) return deny();
      const { data, error } = await db.rpc('authorize_pdf_build', {
        p_hash: await hash(body.key), p_host: host,
      }).maybeSingle();
      if (error) throw error;
      return data ? reply(data) : deny();
    }

    const token = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return reply({ error: 'Sign in required' }, 401);
    const { data: { user }, error: authError } = await db.auth.getUser(token);
    if (authError || !user) return reply({ error: 'Invalid session' }, 401);
    const { data: profile } = await db.from('profiles').select('role,status').eq('id', user.id).single();
    if (profile?.role !== 'admin' || profile.status !== 'active') return reply({ error: 'Admin required' }, 403);

    if (!hasSecondFactor(token, user.id)) return reply({ error: 'Admin verification required' }, 403);
    const licenses = db.from('deployment_licenses');
    if (body.action === 'list') {
      const { data, error } = await licenses.select(fields).order('created_at', { ascending: false });
      if (error) throw error;
      return reply({ licenses: data });
    }
    if (body.action === 'issue' || body.action === 'renew') {
      const expiry = Date.parse(body.expires_at);
      if (!Number.isFinite(expiry) || expiry <= Date.now()) return reply({ error: 'Choose a future expiry' }, 400);
      const expires_at = new Date(expiry).toISOString();
      if (body.action === 'issue') {
        if (!host) return reply({ error: 'Enter a hostname without protocol, port or path' }, 400);
        const key = 'pdf_' + hex(crypto.getRandomValues(new Uint8Array(32)));
        const { data, error } = await licenses.insert({
          host, key_hash: await hash(key), created_by: user.id, expires_at,
        }).select(fields).single();
        if (error) throw error;
        return reply({ license: data, key });
      }
      const { data, error } = await licenses.update({ expires_at, changed_by: user.id })
        .eq('id', body.id).neq('status', 'revoked').select(fields).maybeSingle();
      if (error) throw error;
      return data ? reply({ license: data }) : deny();
    }
    const status = body.action === 'pause' ? 'paused' : body.action === 'activate' ? 'active'
      : body.action === 'revoke' ? 'revoked' : null;
    if (!status) return reply({ error: 'Unknown action' }, 400);
    const { data, error } = await licenses.update({ status, changed_by: user.id })
      .eq('id', body.id).neq('status', 'revoked').select(fields).maybeSingle();
    if (error) throw error;
    return data ? reply({ license: data }) : deny();
  } catch {
    return reply({ error: 'License service unavailable' }, 503);
  }
}
