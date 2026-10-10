import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, RefreshCw, Trash2 } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import SiteHeader from '@/components/common/SiteHeader';
import { toast } from '@/components/ui/use-toast';

export default function Admin() {
  const [users, setUsers] = useState([]); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ email: '', password: '', plan: 'plus', role: 'user' });
  const call = useCallback(async (action, payload = {}) => {
    const { data, error } = await supabase.functions.invoke('admin-users', { body: { action, ...payload } });
    if (error) throw error; if (data?.error) throw new Error(data.error); return data;
  }, []);
  const load = useCallback(async () => { setLoading(true); try { setUsers((await call('list')).users || []); } catch (error) { toast({ variant: 'destructive', title: 'Could not load users', description: error.message }); } finally { setLoading(false); } }, [call]);
  useEffect(() => { load(); }, [load]);
  const create = async (event) => { event.preventDefault(); try { await call('create', form); setForm({ email: '', password: '', plan: 'plus', role: 'user' }); await load(); toast({ title: 'User created' }); } catch (error) { toast({ variant: 'destructive', title: 'Could not create user', description: error.message }); } };
  const update = async (id, changes) => { try { await call('update', { id, ...changes }); await load(); } catch (error) { toast({ variant: 'destructive', title: 'Update failed', description: error.message }); } };
  const reset = async (email) => { try { await call('reset', { email }); toast({ title: 'Password reset email sent' }); } catch (error) { toast({ variant: 'destructive', title: 'Reset failed', description: error.message }); } };
  const remove = async (id) => { if (!confirm('Delete this account permanently?')) return; try { await call('delete', { id }); await load(); } catch (error) { toast({ variant: 'destructive', title: 'Delete failed', description: error.message }); } };
  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-5xl px-5 pb-24 pt-14"><ToolPageHeader icon={ShieldCheck} title="Admin dashboard" description="Create accounts and control PdfFlow access." />
    <form onSubmit={create} className="mt-10 grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-5"><Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /><Input type="password" minLength={8} placeholder="Temporary password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><Select value={form.plan} onValueChange={(plan) => setForm({ ...form, plan })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plus">Plus</SelectItem><SelectItem value="pro">Pro</SelectItem></SelectContent></Select><Select value={form.role} onValueChange={(role) => setForm({ ...form, role })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent></Select><Button type="submit"><UserPlus className="h-4 w-4" /> Create</Button></form>
    <div className="mt-6 overflow-hidden rounded-2xl border bg-card"><div className="flex items-center justify-between border-b p-4"><h2 className="font-semibold">Accounts</h2><Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</Button></div>{loading ? <p className="p-6 text-muted-foreground">Loading accounts…</p> : <div className="divide-y">{users.map((user) => <div key={user.id} className="grid items-center gap-3 p-4 md:grid-cols-[1fr_7rem_7rem_8rem_auto]"><div className="min-w-0"><p className="truncate font-medium">{user.email}</p></div><Select value={user.plan} onValueChange={(plan) => update(user.id, { plan })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plus">Plus</SelectItem><SelectItem value="pro">Pro</SelectItem></SelectContent></Select><Select value={user.role} onValueChange={(role) => update(user.id, { role })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="user">User</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent></Select><Select value={user.status} onValueChange={(status) => update(user.id, { status })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select><div className="flex gap-1"><Button variant="outline" size="sm" onClick={() => reset(user.email)}>Reset</Button><Button variant="ghost" size="icon" onClick={() => remove(user.id)}><Trash2 className="h-4 w-4" /></Button></div></div>)}</div>}</div>
  </main></div>;
}
