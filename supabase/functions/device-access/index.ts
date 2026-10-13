import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { autoRefreshToken: false, persistSession: false } });
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: caller, error: authError } = await admin.auth.getUser(token);
    if (authError || !caller.user) throw new Error('Unauthorized');

    const body = await req.json();
    const deviceId = body.device_id;
    if (!/^[0-9a-f-]{36}$/i.test(String(deviceId || ''))) throw new Error('Invalid device identifier');
    const device = {
      bound_device_label: clean(body.device_label, 120),
      bound_browser: clean(body.browser, 60),
      bound_operating_system: clean(body.operating_system, 60),
      bound_device_type: clean(body.device_type, 30),
    };
    const ipAddress = clientIp(req);
    const userAgent = req.headers.get('user-agent') || '';
    const { data: profile, error: profileError } = await admin.from('profiles').select('role,email,bound_device_id').eq('id', caller.user.id).single();
    if (profileError) throw profileError;
    if (profile.role === 'admin') return json({ allowed: true, admin: true });
    if (profile.bound_device_id && profile.bound_device_id !== deviceId) {
      await audit(admin, 'login.blocked_device', caller.user.id, profile.email, ipAddress, userAgent, { attempted_device: device.bound_device_label });
      return json({ error: 'This account is already linked to another device. Ask the administrator to reset device access.' }, 403);
    }
    if (!profile.bound_device_id) {
      const { error } = await admin.from('profiles').update({ bound_device_id: deviceId, device_bound_at: new Date().toISOString(), bound_ip_address: ipAddress, last_ip_address: ipAddress, last_seen_at: new Date().toISOString(), ...device }).eq('id', caller.user.id).is('bound_device_id', null);
      if (error) throw error;
      const { data: boundProfile, error: boundError } = await admin.from('profiles').select('bound_device_id').eq('id', caller.user.id).single();
      if (boundError) throw boundError;
      if (boundProfile.bound_device_id !== deviceId) return json({ error: 'This account is already linked to another device. Ask the administrator to reset device access.' }, 403);
      await audit(admin, 'device.bound', caller.user.id, profile.email, ipAddress, userAgent, { device: device.bound_device_label });
    } else {
      const { error } = await admin.from('profiles').update({ last_ip_address: ipAddress, last_seen_at: new Date().toISOString() }).eq('id', caller.user.id);
      if (error) throw error;
    }
    return json({ allowed: true });
  } catch (error) {
    return json({ error: error.message }, 400);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

function clean(value: unknown, max: number) { return String(value || 'Unknown').trim().slice(0, max); }
function clientIp(req: Request) { return (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim(); }
async function audit(admin: ReturnType<typeof createClient>, eventType: string, userId: string, email: string, ipAddress: string, userAgent: string, details: Record<string, unknown>) {
  await admin.from('security_audit_logs').insert({ event_type: eventType, actor_id: userId, actor_email: email, target_id: userId, target_email: email, ip_address: ipAddress, user_agent: userAgent, details });
}
