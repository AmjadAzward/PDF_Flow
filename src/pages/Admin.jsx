import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PasswordInput from '@/components/common/PasswordInput';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import SiteHeader from '@/components/common/SiteHeader';
import { toast } from '@/components/ui/use-toast';

const emptyForm = { email: '', password: '', role: 'user' };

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
    try { await call('create', form); setForm(emptyForm); await load(); toast({ title: 'Account created', description: `${form.email} can now sign in.` }); }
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
  const remove = async (id) => {
    if (!confirm('Delete this account permanently?')) return;
    try { await call('delete', { id }); await load(); }
    catch (error) { toast({ variant: 'destructive', title: 'Delete failed', description: error.message }); }
  };

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-5xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={ShieldCheck} title="Admin dashboard" description="Create user and administrator accounts, reset passwords, and control access." />
    <section className="mt-10 rounded-2xl border bg-card p-5">
      <div className="mb-5"><h2 className="text-lg font-semibold">Create account</h2><p className="mt-1 text-sm text-muted-foreground">All accounts receive access to the complete PdfFlow toolset.</p></div>
      <form onSubmit={create} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_10rem_auto]">
        <Input type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <PasswordInput minLength={8} placeholder="Temporary password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        <Select value={form.role} onValueChange={(role) => setForm({ ...form, role })}><SelectTrigger aria-label="Account role"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent></Select>
        <Button type="submit" disabled={creating}><UserPlus className="h-4 w-4" /> {creating ? 'Creating…' : 'Create'}</Button>
      </form>
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-4"><div><h2 className="font-semibold">Accounts</h2><p className="text-xs text-muted-foreground">{users.length} total</p></div><Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</Button></div>
      {loading ? <p className="p-6 text-muted-foreground">Loading accounts…</p> : <div className="divide-y">{users.map((user) => <div key={user.id} className="grid items-center gap-3 p-4 md:grid-cols-[minmax(0,1fr)_8rem_9rem_auto]">
        <p className="truncate font-medium">{user.email}</p>
        <Select value={user.role} onValueChange={(role) => update(user.id, { role })}><SelectTrigger aria-label={`Role for ${user.email}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent></Select>
        <Select value={user.status} onValueChange={(status) => update(user.id, { status })}><SelectTrigger aria-label={`Status for ${user.email}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select>
        <div className="flex justify-end gap-1"><Button variant="outline" size="sm" onClick={() => reset(user.email)}>Reset password</Button><Button variant="ghost" size="icon" aria-label={`Delete ${user.email}`} onClick={() => remove(user.id)}><Trash2 className="h-4 w-4" /></Button></div>
      </div>)}</div>}
    </section>
  </main></div>;
}
