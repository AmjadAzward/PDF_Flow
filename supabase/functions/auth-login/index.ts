import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const url = Deno.env.get('SUPABASE_URL')!;
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const admin = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
  const ipAddress = clientIp(req);
  const userAgent = req.headers.get('user-agent') || '';
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^\S+@\S+\.\S+$/.test(email) || !password) throw new Error('Invalid email or password');
    const identifier = await sha256(`${email}|${ipAddress}`);
    const { data: limit } = await admin.from('login_rate_limits').select('*').eq('identifier', identifier).maybeSingle();
    if (limit?.locked_until && new Date(limit.locked_until) > new Date()) {
      await audit(admin, 'login.blocked_rate_limit', { target_email: email, ip_address: ipAddress, user_agent: userAgent });
      return json({ error: `Too many login attempts. Try again after ${new Date(limit.locked_until).toISOString()}.` }, 429);
    }

    const auth = createClient(url, anon, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data, error } = await auth.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      const windowStart = limit?.first_failed_at ? new Date(limit.first_failed_at) : null;
      const insideWindow = windowStart && Date.now() - windowStart.getTime() < WINDOW_MINUTES * 60_000;
      const failedAttempts = insideWindow ? Number(limit.failed_attempts || 0) + 1 : 1;
      const lockedUntil = failedAttempts >= MAX_ATTEMPTS ? new Date(Date.now() + WINDOW_MINUTES * 60_000).toISOString() : null;
      await admin.from('login_rate_limits').upsert({ identifier, failed_attempts: failedAttempts, first_failed_at: insideWindow ? limit.first_failed_at : new Date().toISOString(), locked_until: lockedUntil, last_ip_address: ipAddress, updated_at: new Date().toISOString() });
      const { data: target } = await admin.from('profiles').select('id').ilike('email', email).maybeSingle();
      await audit(admin, lockedUntil ? 'login.locked' : 'login.failed', { target_id: target?.id, target_email: email, ip_address: ipAddress, user_agent: userAgent, details: { failed_attempts: failedAttempts } });
      return json({ error: lockedUntil ? 'Too many login attempts. Try again in 15 minutes.' : 'Invalid email or password' }, lockedUntil ? 429 : 401);
    }

    await admin.from('login_rate_limits').delete().eq('identifier', identifier);
    await audit(admin, 'login.succeeded', { actor_id: data.user.id, actor_email: email, target_id: data.user.id, target_email: email, ip_address: ipAddress, user_agent: userAgent });
    return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
  } catch (error) {
    return json({ error: error.message || 'Unable to log in' }, 400);
  }
});

async function audit(admin: ReturnType<typeof createClient>, eventType: string, values: Record<string, unknown>) {
  await admin.from('security_audit_logs').insert({ event_type: eventType, ...values });
}

function clientIp(req: Request) {
  return (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
