import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { autoRefreshToken: false, persistSession: false } });
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: caller, error: authError } = await admin.auth.getUser(token);
    if (authError || !caller.user) throw new Error('Unauthorized');

    const { device_id: deviceId } = await req.json();
    if (!/^[0-9a-f-]{36}$/i.test(String(deviceId || ''))) throw new Error('Invalid device identifier');
    const { data: profile, error: profileError } = await admin.from('profiles').select('role,bound_device_id').eq('id', caller.user.id).single();
    if (profileError) throw profileError;
    if (profile.role === 'admin') return json({ allowed: true, admin: true });
    if (profile.bound_device_id && profile.bound_device_id !== deviceId) return json({ error: 'This account is already linked to another device. Ask the administrator to reset device access.' }, 403);
    if (!profile.bound_device_id) {
      const { error } = await admin.from('profiles').update({ bound_device_id: deviceId, device_bound_at: new Date().toISOString() }).eq('id', caller.user.id).is('bound_device_id', null);
      if (error) throw error;
      const { data: boundProfile, error: boundError } = await admin.from('profiles').select('bound_device_id').eq('id', caller.user.id).single();
      if (boundError) throw boundError;
      if (boundProfile.bound_device_id !== deviceId) return json({ error: 'This account is already linked to another device. Ask the administrator to reset device access.' }, 403);
    }
    return json({ allowed: true });
  } catch (error) {
    return json({ error: error.message }, 400);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}
