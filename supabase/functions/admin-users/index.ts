import { hasSecondFactor } from '../_shared/assurance.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const authorization = req.headers.get('Authorization') || '';
    const admin = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
    const token = authorization.replace(/^Bearer\s+/i, '');
    const { data: caller, error: authError } = await admin.auth.getUser(token);
    if (authError || !caller?.user) throw new Error('Unauthorized');
    if (!hasSecondFactor(token, caller.user.id)) return json({ error: 'Admin verification required' }, 403);
    const { data: profile } = await admin.from('profiles').select('role,status').eq('id', caller.user.id).single();
    if (profile?.role !== 'admin' || profile?.status !== 'active') throw new Error('Admin access required');

    const body = await req.json();
    const requestMeta = { ip_address: clientIp(req), user_agent: req.headers.get('user-agent') || '' };
    if (body.action === 'list') {
      const { data: authData, error } = await admin.auth.admin.listUsers({ perPage: 1000 }); if (error) throw error;
      const { data: profiles } = await admin.from('profiles').select('*');
      const byId = new Map((profiles || []).map((item) => [item.id, item]));
      const { data: auditLogs, error: auditError } = await admin.from('security_audit_logs').select('*').order('created_at', { ascending: false }).limit(50); if (auditError) throw auditError;
      return json({ users: authData.users.map((user) => ({ email: user.email, status: user.banned_until ? 'suspended' : 'active', ...byId.get(user.id), id: user.id })), audit_logs: auditLogs || [] });
    }
    if (body.action === 'create') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body.starts_at || '')) throw new Error('A valid account start date is required');
      const fullName = String(body.full_name || '').trim();
      const countryCode = String(body.country_code || '').trim();
      const localMobile = String(body.mobile || '').replace(/\D/g, '').replace(/^0+/, '');
      const mobile = `${countryCode} ${localMobile}`;
      const email = String(body.email || '').trim().toLowerCase();
      if (fullName.length < 2 || fullName.length > 100) throw new Error('Full name is required');
      if (!/^\+[0-9]{1,4}$/.test(countryCode) || !/^[0-9]{6,14}$/.test(localMobile)) throw new Error('Enter a valid country code and mobile number');
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address');
      await ensureUniqueContact(admin, email, mobile);
      const password = String(body.password || '');
      const specialCount = (password.match(/[^A-Za-z0-9]/g) || []).length;
      if (password.length !== 10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password) || specialCount !== 1) throw new Error('Password must be exactly 10 characters with letters, numbers, and one special character');
      const { data, error } = await admin.auth.admin.createUser({ email, password: body.password, email_confirm: true }); if (error) throw error;
      const { error: profileError } = await admin.from('profiles').upsert({ id: data.user.id, email, display_name: fullName, mobile, role: 'user', plan: 'pro', status: 'active', starts_at: body.starts_at, expires_at: addDays(body.starts_at, 30) });
      if (profileError) { await admin.auth.admin.deleteUser(data.user.id); throw profileError; }
      await audit(admin, 'user.created', caller.user.id, caller.user.email || '', data.user.id, email, requestMeta, { starts_at: body.starts_at });
      return json({ user: data.user });
    }
    if (body.action === 'update') {
      const { data: target } = await admin.from('profiles').select('role,starts_at,email,status').eq('id', body.id).single();
      if (!target) throw new Error('Account not found');
      if (target.role === 'admin') throw new Error('The owner admin account cannot be changed');
      const changes: Record<string, string> = {}; if (body.status) changes.status = body.status; if (body.full_name !== undefined) { const name = String(body.full_name).trim(); if (name.length < 2 || name.length > 100) throw new Error('Enter a valid full name'); changes.display_name = name; } if (body.mobile !== undefined) { const mobile = String(body.mobile).trim(); if (!/^\+[0-9]{1,4}\s[0-9]{6,14}$/.test(mobile)) throw new Error('Enter the mobile number with its country code'); changes.mobile = mobile; } if (body.email !== undefined) { const email = String(body.email).trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address'); changes.email = email; } await ensureUniqueContact(admin, changes.email, changes.mobile, body.id); if (changes.email) { const { error: authError } = await admin.auth.admin.updateUserById(body.id, { email: changes.email }); if (authError) throw authError; } if (body.password) { const password = String(body.password); const specialCount = (password.match(/[^A-Za-z0-9]/g) || []).length; if (password.length !== 10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password) || specialCount !== 1) throw new Error('Password must be exactly 10 characters with letters, numbers, and one special character'); const { error: passwordError } = await admin.auth.admin.updateUserById(body.id, { password }); if (passwordError) throw passwordError; } if (body.starts_at && /^\d{4}-\d{2}-\d{2}$/.test(body.starts_at)) { changes.starts_at = body.starts_at; changes.expires_at = addDays(body.starts_at, 30); } if (body.expires_at) { const startDate = body.starts_at || target.starts_at; if (!/^\d{4}-\d{2}-\d{2}$/.test(body.expires_at) || body.expires_at <= startDate) throw new Error('Expiry date must be after the start date'); changes.expires_at = body.expires_at; }
      if (Object.keys(changes).length) { const { error } = await admin.from('profiles').update(changes).eq('id', body.id); if (error) throw error; }
      if (body.status) await admin.auth.admin.updateUserById(body.id, { ban_duration: body.status === 'suspended' ? '876000h' : 'none' });
      await audit(admin, 'user.updated', caller.user.id, caller.user.email || '', body.id, changes.email || target.email, requestMeta, { fields: Object.keys(changes).filter((field) => field !== 'password') });
      if (body.password) await audit(admin, 'password.reset_by_admin', caller.user.id, caller.user.email || '', body.id, changes.email || target.email, requestMeta);
      if (body.status && body.status !== target.status) await audit(admin, 'user.status_changed', caller.user.id, caller.user.email || '', body.id, changes.email || target.email, requestMeta, { from: target.status, to: body.status });
      return json({ ok: true });
    }
    if (body.action === 'extend') {
      const { data: target, error: targetError } = await admin.from('profiles').select('role,expires_at').eq('id', body.id).single(); if (targetError) throw targetError;
      if (target.role === 'admin') throw new Error('The owner admin account does not expire');
      const today = new Date().toISOString().slice(0, 10);
      const baseDate = target.expires_at > today ? target.expires_at : today;
      const expiresAt = addDays(baseDate, 30);
      const { error } = await admin.from('profiles').update({ expires_at: expiresAt, status: 'active' }).eq('id', body.id); if (error) throw error;
      await audit(admin, 'membership.extended', caller.user.id, caller.user.email || '', body.id, '', requestMeta, { expires_at: expiresAt });
      return json({ expires_at: expiresAt });
    }
    if (body.action === 'reset-device') {
      const { data: target, error: targetError } = await admin.from('profiles').select('role').eq('id', body.id).single(); if (targetError) throw targetError;
      if (target.role === 'admin') throw new Error('The administrator account is not device restricted');
      const { data: deviceProfile } = await admin.from('profiles').select('email,bound_device_label,bound_ip_address').eq('id', body.id).single();
      const { error } = await admin.from('profiles').update({ bound_device_id: null, device_bound_at: null, bound_device_label: null, bound_browser: null, bound_operating_system: null, bound_device_type: null, bound_ip_address: null, last_ip_address: null, last_seen_at: null }).eq('id', body.id); if (error) throw error;
      await audit(admin, 'device.reset_by_admin', caller.user.id, caller.user.email || '', body.id, deviceProfile?.email || '', requestMeta, { previous_device: deviceProfile?.bound_device_label, previous_ip: deviceProfile?.bound_ip_address });
      return json({ ok: true });
    }
    if (body.action === 'delete') { const { data: target } = await admin.from('profiles').select('role,email').eq('id', body.id).single(); if (!target) throw new Error('Account not found'); if (target.role === 'admin') throw new Error('The owner admin account cannot be deleted'); const { error } = await admin.auth.admin.deleteUser(body.id); if (error) throw error; await audit(admin, 'user.deleted', caller.user.id, caller.user.email || '', body.id, target.email || '', requestMeta); return json({ ok: true }); }
    throw new Error('Unknown action');
  } catch (error) { return json({ error: error.message }, 400); }
});

function json(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } }); }

function addDays(date: string, days: number) { const value = new Date(`${date}T00:00:00Z`); value.setUTCDate(value.getUTCDate() + days); return value.toISOString().slice(0, 10); }

async function ensureUniqueContact(admin: ReturnType<typeof createClient>, email?: string, mobile?: string, excludeId?: string) {
  if (email) {
    let query = admin.from('profiles').select('id').ilike('email', email);
    if (excludeId) query = query.neq('id', excludeId);
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    if (data) throw new Error('This email address is already used by another account');
  }
  if (mobile) {
    let query = admin.from('profiles').select('id').eq('mobile', mobile);
    if (excludeId) query = query.neq('id', excludeId);
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    if (data) throw new Error('This mobile number is already used by another account');
  }
}

function clientIp(req: Request) { return (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim(); }

async function audit(admin: ReturnType<typeof createClient>, eventType: string, actorId: string, actorEmail: string, targetId: string, targetEmail: string, requestMeta: Record<string, string>, details: Record<string, unknown> = {}) {
  const { error } = await admin.from('security_audit_logs').insert({ event_type: eventType, actor_id: actorId, actor_email: actorEmail, target_id: targetId, target_email: targetEmail, ...requestMeta, details });
  if (error) throw error;
}
