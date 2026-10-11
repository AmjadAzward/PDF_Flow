import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, RefreshCw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PasswordInput from '@/components/common/PasswordInput';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import SiteHeader from '@/components/common/SiteHeader';
import { toast } from '@/components/ui/use-toast';
import { addDays, todayIso } from '@/lib/accountAccess';

const randomIndex = (length) => crypto.getRandomValues(new Uint32Array(1))[0] % length;
const pick = (characters) => characters[randomIndex(characters.length)];
const generatePassword = () => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const numbers = '23456789';
  const special = '!@#$%&*?';
  const all = upper + lower + numbers;
  const password = [pick(upper), pick(lower), pick(numbers), pick(special), ...Array.from({ length: 6 }, () => pick(all))];
  for (let index = password.length - 1; index > 0; index -= 1) {
    const swap = randomIndex(index + 1);
    [password[index], password[swap]] = [password[swap], password[index]];
  }
  return password.join('');
};
const countryCodes = [
  ['+94', 'Sri Lanka'], ['+91', 'India'], ['+971', 'UAE'], ['+44', 'United Kingdom'],
  ['+1', 'USA / Canada'], ['+61', 'Australia'], ['+65', 'Singapore'], ['+60', 'Malaysia'],
];
const emptyForm = () => ({ full_name: '', country_code: '+94', mobile: '', email: '', password: generatePassword(), starts_at: todayIso() });

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const call = useCallback(async (action, payload = {}) => {
    const { data, error } = await supabase.functions.invoke('admin-users', { body: { action, ...payload } });
    if (error) {
      let message = error.message;
      try {
        const details = await error.context?.json();
        message = details?.error || message;
      } catch {
        // Keep the SDK error when the response has no JSON body.
      }
      throw new Error(message);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }, []);
  const load = useCallback(async () => {
    setLoading(true);
    try { setUsers((await call('list')).users || []); }
    catch (error) { toast({ variant: 'destructive', title: 'Could not load users', description: error.message }); }
    finally { setLoading(false); }
  }, [call]);
  useEffect(() => { load(); }, [load]);
  const create = async (event) => {
    event.preventDefault(); setCreating(true);
    try { await call('create', form); setForm(emptyForm()); await load(); toast({ title: 'Account created', description: `${form.email} is active for 30 days from ${form.starts_at}.` }); }
    catch (error) { toast({ variant: 'destructive', title: 'Could not create user', description: error.message }); }
    finally { setCreating(false); }
  };
  const update = async (id, changes) => {
    try { await call('update', { id, ...changes }); await load(); }
    catch (error) { toast({ variant: 'destructive', title: 'Update failed', description: error.message }); }
  };
  const reset = async (email) => {
    try { await call('reset', { email }); toast({ title: 'Password reset email sent' }); }
    catch (error) { toast({ variant: 'destructive', title: 'Reset failed', description: error.message }); }
  };
  const extend = async (id, email) => {
    try { const result = await call('extend', { id }); await load(); toast({ title: 'Membership extended', description: `${email} is active until ${result.expires_at}.` }); }
    catch (error) { toast({ variant: 'destructive', title: 'Extension failed', description: error.message }); }
  };
  const remove = async (id) => {
    if (!confirm('Delete this account permanently?')) return;
    try { await call('delete', { id }); await load(); }
    catch (error) { toast({ variant: 'destructive', title: 'Delete failed', description: error.message }); }
  };

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-5xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={ShieldCheck} title="User management" description="Create user accounts, reset passwords, and control access." />
    <section className="mt-10 rounded-2xl border bg-card p-5">
      <div className="mb-5"><h2 className="text-lg font-semibold">Create account</h2><p className="mt-1 text-sm text-muted-foreground">Each user account remains active for 30 days from its selected start date.</p></div>
      <form onSubmit={create} className="grid gap-3 md:grid-cols-2">
        <Input type="text" placeholder="Full name" value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} minLength={2} maxLength={100} required />
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2"><Select value={form.country_code} onValueChange={(country_code) => setForm({ ...form, country_code })}><SelectTrigger aria-label="Country code"><span>{form.country_code}</span></SelectTrigger><SelectContent>{countryCodes.map(([code, country]) => <SelectItem key={code} value={code}>{code} · {country}</SelectItem>)}</SelectContent></Select><Input type="tel" inputMode="numeric" placeholder="Mobile number" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value.replace(/[^0-9\s-]/g, '') })} maxLength={18} required /></div>
        <Input type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <div className="flex gap-2"><PasswordInput minLength={10} maxLength={10} placeholder="10-character password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><Button type="button" variant="outline" onClick={() => setForm({ ...form, password: generatePassword() })}><RefreshCw className="h-4 w-4" /> Generate</Button></div>
        <label className="space-y-1.5 text-sm font-medium">Start date<Input type="date" value={form.starts_at} onChange={(event) => setForm({ ...form, starts_at: event.target.value })} required /></label>
        <label className="space-y-1.5 text-sm font-medium">Expiry date<Input type="date" value={addDays(form.starts_at, 30)} readOnly className="bg-muted" /></label>
        <Button type="submit" disabled={creating} className="md:col-span-2"><UserPlus className="h-4 w-4" /> {creating ? 'Creating…' : 'Create user account'}</Button>
      </form>
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-4"><div><h2 className="font-semibold">Accounts</h2><p className="text-xs text-muted-foreground">{users.length} total</p></div><Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</Button></div>
      {loading ? <p className="p-6 text-muted-foreground">Loading accounts…</p> : <div className="divide-y">{users.map((user) => <div key={user.id} className="grid items-center gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_6rem_10rem_10rem_9rem_auto]">
        <div className="min-w-0"><p className="truncate font-medium">{user.display_name || 'Unnamed user'}</p><p className="truncate text-xs text-muted-foreground">{user.email}{user.mobile ? ` · ${user.mobile}` : ''}</p></div>
        <span className="text-sm capitalize text-muted-foreground">{user.role}</span>
        {user.role === 'admin' ? <span className="text-sm text-muted-foreground">No expiry</span> : <label className="text-xs text-muted-foreground">Starts<Input type="date" value={user.starts_at || ''} onChange={(event) => update(user.id, { starts_at: event.target.value })} className="mt-1 h-9" /></label>}
        {user.role === 'admin' ? <span className="text-sm text-muted-foreground">—</span> : <label className="text-xs text-muted-foreground">Expires<Input type="date" value={user.expires_at || ''} min={user.starts_at || undefined} onChange={(event) => update(user.id, { expires_at: event.target.value })} className="mt-1 h-9" /></label>}
        {user.role === 'admin' ? <span className="text-sm capitalize text-muted-foreground">Active</span> : <Select value={user.status} onValueChange={(status) => update(user.id, { status })}><SelectTrigger aria-label={`Status for ${user.email}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="suspended">Disabled</SelectItem></SelectContent></Select>}
        <div className="flex flex-wrap items-center justify-end gap-1">{user.role !== 'admin' && <><Button variant="outline" size="sm" onClick={() => extend(user.id, user.email)}><CalendarPlus className="h-4 w-4" /> +1 month</Button><Button variant="outline" size="sm" onClick={() => reset(user.email)}>Reset password</Button><Button variant="ghost" size="icon" aria-label={`Delete ${user.email}`} onClick={() => remove(user.id)}><Trash2 className="h-4 w-4" /></Button></>}</div>
      </div>)}</div>}
    </section>
  </main></div>;
}
