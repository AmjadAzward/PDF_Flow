import LicenseManager from "@/components/LicenseManager";
import React, { useCallback, useEffect, useState } from 'react';
import { Activity, CalendarPlus, Clock3, Laptop, MonitorX, Pencil, RefreshCw, ShieldCheck, Trash2, UserCheck, UserPlus, UserX } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PasswordInput from '@/components/common/PasswordInput';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import SiteHeader from '@/components/common/SiteHeader';
import { toast } from '@/components/ui/use-toast';
import { addDays, todayIso } from '@/lib/accountAccess';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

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
const formatDateTime = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Not available';
const eventLabels = {
  'license.issued': 'License issued', 'license.paused': 'License paused',
  'license.activated': 'License activated', 'license.revoked': 'License revoked',
  'license.expiry_changed': 'License expiry changed',
  'user.created': 'User created', 'user.updated': 'User updated', 'user.deleted': 'User deleted',
  'user.status_changed': 'Account status changed', 'password.reset_by_admin': 'Password reset',
  'device.bound': 'Device linked', 'device.reset_by_admin': 'Device access reset',
  'login.succeeded': 'Login successful', 'login.failed': 'Login failed', 'login.locked': 'Login temporarily locked',
  'login.blocked_rate_limit': 'Rate-limited login blocked', 'login.blocked_device': 'Unrecognized device blocked',
  'membership.extended': 'Membership extended',
};

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [resettingDevice, setResettingDevice] = useState(null);
  const [saving, setSaving] = useState(false);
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
    try { const result = await call('list'); setUsers(result.users || []); setAuditLogs(result.audit_logs || []); }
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
  const saveEdit = async (event) => {
    event.preventDefault(); setSaving(true);
    try { await call('update', { id: editing.id, full_name: editing.display_name, email: editing.email, mobile: editing.mobile, starts_at: editing.starts_at, expires_at: editing.expires_at, status: editing.status, password: editing.password }); setEditing(null); await load(); toast({ title: 'User updated' }); }
    catch (error) { toast({ variant: 'destructive', title: 'Update failed', description: error.message }); }
    finally { setSaving(false); }
  };
  const resetDevice = async () => {
    const target = resettingDevice;
    try { await call('reset-device', { id: target.id }); setResettingDevice(null); setEditing((current) => current?.id === target.id ? { ...current, bound_device_id: null, device_bound_at: null, bound_device_label: null, bound_ip_address: null, last_ip_address: null, last_seen_at: null } : current); await load(); toast({ title: 'Device access reset', description: `${target.email} can now sign in on a new device.` }); }
    catch (error) { toast({ variant: 'destructive', title: 'Device reset failed', description: error.message }); }
  };
  const remove = async (id, email) => {
    try { await call('delete', { id }); setDeleting(null); await load(); toast({ title: 'User deleted', description: `${email} was permanently removed.` }); }
    catch (error) { toast({ variant: 'destructive', title: 'Delete failed', description: error.message }); }
  };
  const today = todayIso();
  const soon = addDays(today, 7);
  const regularUsers = users.filter((user) => user.role !== 'admin');
  const expiredUsers = regularUsers.filter((user) => user.expires_at && user.expires_at <= today);
  const expiringUsers = regularUsers.filter((user) => user.status === 'active' && user.expires_at > today && user.expires_at <= soon);
  const activeUsers = regularUsers.filter((user) => user.status === 'active' && (!user.starts_at || user.starts_at <= today) && (!user.expires_at || user.expires_at > today));
  const disabledUsers = regularUsers.filter((user) => user.status !== 'active');
  const linkedUsers = regularUsers.filter((user) => user.bound_device_id);
  const dashboardMetrics = [
    { label: 'Active users', value: activeUsers.length, icon: UserCheck },
    { label: 'Expiring in 7 days', value: expiringUsers.length, icon: Clock3 },
    { label: 'Expired accounts', value: expiredUsers.length, icon: UserX },
    { label: 'Disabled accounts', value: disabledUsers.length, icon: ShieldCheck },
    { label: 'Linked devices', value: linkedUsers.length, icon: Laptop },
  ];

  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-7xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={ShieldCheck} title="User management" description="Create user accounts, reset passwords, and control access." />
    <LicenseManager onChange={load} />
    <section className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{dashboardMetrics.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="h-4 w-4 text-primary" /></div><p className="mt-2 text-3xl font-semibold">{value}</p></div>)}</section>
    {expiringUsers.length > 0 && <section className="mt-4 rounded-2xl border border-primary/30 bg-primary/5 p-4"><div className="flex items-center gap-2 font-semibold"><Clock3 className="h-4 w-4 text-primary" /> Expiring soon</div><div className="mt-3 flex flex-wrap gap-2">{expiringUsers.map((user) => <button type="button" key={user.id} onClick={() => setEditing({ ...user, password: '' })} className="rounded-full border bg-background px-3 py-1.5 text-sm hover:border-primary hover:text-primary">{user.display_name || user.email} · {user.expires_at}</button>)}</div></section>}
    <section className="mt-6 rounded-2xl border bg-card p-5">
      <div className="mb-5"><h2 className="text-lg font-semibold">Create account</h2><p className="mt-1 text-sm text-muted-foreground">Each user account remains active for 30 days from its selected start date.</p></div>
      <form onSubmit={create} className="grid gap-3 md:grid-cols-2">
        <Input type="text" placeholder="Full name" value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} minLength={2} maxLength={100} required />
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2"><Select value={form.country_code} onValueChange={(country_code) => setForm({ ...form, country_code })}><SelectTrigger aria-label="Country code"><span>{form.country_code}</span></SelectTrigger><SelectContent>{countryCodes.map(([code, country]) => <SelectItem key={code} value={code}>{code} · {country}</SelectItem>)}</SelectContent></Select><Input type="tel" inputMode="numeric" placeholder="Mobile number" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value.replace(/[^0-9\s-]/g, '') })} maxLength={18} required /></div>
        <Input type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <div className="flex gap-2"><PasswordInput minLength={10} maxLength={10} placeholder="10-character password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><Button type="button" variant="outline" onClick={() => setForm({ ...form, password: generatePassword() })}><RefreshCw className="h-4 w-4" /> Generate</Button></div>
        <label className="block space-y-2 text-sm font-medium">Start date<Input type="date" value={form.starts_at} onChange={(event) => setForm({ ...form, starts_at: event.target.value })} required /></label>
        <label className="block space-y-2 text-sm font-medium">Expiry date<Input type="date" value={addDays(form.starts_at, 30)} readOnly className="bg-muted" /></label>
        <Button type="submit" disabled={creating} className="md:col-span-2"><UserPlus className="h-4 w-4" /> {creating ? 'Creating…' : 'Create user account'}</Button>
      </form>
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-4"><div><h2 className="font-semibold">Accounts</h2><p className="text-xs text-muted-foreground">{users.length} total</p></div><Button variant="ghost" size="sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</Button></div>
      {loading ? <p className="p-6 text-muted-foreground">Loading accounts…</p> : <div className="overflow-x-auto"><table className="w-full min-w-[68rem] table-fixed text-left">
        <thead className="border-b bg-muted/35 text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="w-[28%] px-5 py-3 font-medium">Account</th><th className="w-[8%] px-3 py-3 font-medium">Role</th><th className="w-[10%] px-3 py-3 font-medium">Starts</th><th className="w-[10%] px-3 py-3 font-medium">Expires</th><th className="w-[8%] px-3 py-3 font-medium">Status</th><th className="w-[36%] px-5 py-3 text-right font-medium">Actions</th></tr></thead>
        <tbody className="divide-y">{users.map((user) => { const expiresSoon = user.role !== 'admin' && user.status === 'active' && user.expires_at > today && user.expires_at <= soon; return <tr key={user.id} className={expiresSoon ? 'align-middle bg-primary/5' : 'align-middle'}>
          <td className="px-5 py-4"><p className="truncate font-medium">{user.display_name || 'Unnamed user'}</p><p className="truncate text-xs text-muted-foreground">{user.email}{user.mobile ? ` · ${user.mobile}` : ''}</p></td>
          <td className="px-3 py-4 text-sm capitalize text-muted-foreground">{user.role}</td>
          <td className="px-3 py-4 text-sm">{user.starts_at || user.created_at?.slice(0, 10) || 'Not available'}</td>
          <td className="px-3 py-4 text-sm">{user.role === 'admin' ? 'No expiry' : user.expires_at}</td>
          <td className="px-3 py-4 text-sm">{user.status === 'active' ? 'Active' : 'Disabled'}</td>
          <td className="px-5 py-4"><div className="flex items-center justify-end gap-1">{user.role !== 'admin' && <><Button variant="ghost" size="icon" aria-label={`Edit ${user.email}`} onClick={() => setEditing({ ...user, password: '' })} className="hover:bg-primary/10 hover:text-primary"><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${user.email}`} onClick={() => setDeleting(user)} className="hover:bg-primary/10 hover:text-primary"><Trash2 className="h-4 w-4" /></Button></>}</div></td>
        </tr>; })}</tbody>
      </table></div>}
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-card"><div className="flex items-center gap-2 border-b p-4"><Activity className="h-4 w-4 text-primary" /><div><h2 className="font-semibold">Recent security activity</h2><p className="text-xs text-muted-foreground">Latest account, license, login and device events</p></div></div>{auditLogs.length === 0 ? <p className="p-5 text-sm text-muted-foreground">No security activity recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[48rem] text-left text-sm"><thead className="border-b bg-muted/35 text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Activity</th><th className="px-4 py-3 font-medium">Account</th><th className="px-4 py-3 font-medium">IP address</th><th className="px-4 py-3 font-medium">Date and time</th></tr></thead><tbody className="divide-y">{auditLogs.slice(0, 15).map((log) => <tr key={log.id}><td className="px-4 py-3 font-medium">{eventLabels[log.event_type] || log.event_type}{log.details?.host && <span className="block text-xs">{log.details.host}</span>}</td><td className="px-4 py-3 text-muted-foreground">{log.target_email || log.actor_email || 'Unknown'}</td><td className="px-4 py-3 text-muted-foreground">{log.ip_address || 'Unknown'}</td><td className="px-4 py-3 text-muted-foreground">{formatDateTime(log.created_at)}</td></tr>)}</tbody></table></div>}</section>
    <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}><DialogContent className="max-w-xl rounded-2xl"><DialogHeader><DialogTitle>Edit user account</DialogTitle><DialogDescription>Update contact details, membership dates, and account access.</DialogDescription></DialogHeader>{editing && <form onSubmit={saveEdit} className="grid gap-3 sm:grid-cols-2">
      <Input placeholder="Full name" value={editing.display_name || ''} onChange={(event) => setEditing({ ...editing, display_name: event.target.value })} required />
      <Input type="tel" placeholder="Mobile with country code" value={editing.mobile || ''} onChange={(event) => setEditing({ ...editing, mobile: event.target.value })} required />
      <Input type="email" placeholder="Email address" value={editing.email || ''} onChange={(event) => setEditing({ ...editing, email: event.target.value })} required className="sm:col-span-2" />
      <label className="block space-y-2 text-sm">Start date<Input type="date" value={editing.starts_at || ''} onChange={(event) => setEditing({ ...editing, starts_at: event.target.value, expires_at: addDays(event.target.value, 30) })} required /></label>
      <label className="block space-y-2 text-sm">Expiry date<div className="flex gap-2"><Input type="date" min={editing.starts_at || undefined} value={editing.expires_at || ''} onChange={(event) => setEditing({ ...editing, expires_at: event.target.value })} required /><Button type="button" variant="outline" className="shrink-0 px-3" aria-label="Add one month to expiry date" title="Add one month" onClick={() => setEditing({ ...editing, expires_at: addDays(editing.expires_at, 30) })}><CalendarPlus className="h-4 w-4" /> +1</Button></div></label>
      <Select value={editing.status} onValueChange={(status) => setEditing({ ...editing, status })}><SelectTrigger className="sm:col-span-2"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="suspended">Disabled</SelectItem></SelectContent></Select>
      <label className="space-y-1 text-sm sm:col-span-2">New password <span className="text-xs text-muted-foreground">(leave blank to keep current)</span><div className="flex gap-2"><PasswordInput minLength={editing.password ? 10 : undefined} maxLength={10} placeholder="Keep current password" value={editing.password || ''} onChange={(event) => setEditing({ ...editing, password: event.target.value })} /><Button type="button" variant="outline" size="icon" aria-label="Generate new password" onClick={() => setEditing({ ...editing, password: generatePassword() })}><RefreshCw className="h-4 w-4" /></Button></div></label>
      <div className="rounded-xl border bg-muted/30 p-3 text-sm sm:col-span-2"><div className="mb-2 flex items-center gap-2 font-medium"><Laptop className="h-4 w-4 text-primary" /> Linked device</div>{editing.bound_device_id ? <div className="grid gap-1 text-muted-foreground sm:grid-cols-2"><p><span className="text-foreground">Device:</span> {editing.bound_device_label || 'Unknown device'}</p><p><span className="text-foreground">Linked:</span> {formatDateTime(editing.device_bound_at)}</p><p><span className="text-foreground">Linked IP:</span> {editing.bound_ip_address || 'Unknown'}</p><p><span className="text-foreground">Last IP:</span> {editing.last_ip_address || 'Unknown'}</p><p className="sm:col-span-2"><span className="text-foreground">Last access:</span> {formatDateTime(editing.last_seen_at)}</p></div> : <p className="text-muted-foreground">This account has not been linked to a device yet.</p>}</div>
      <div className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setResettingDevice(editing)} disabled={!editing.bound_device_id}><MonitorX className="h-4 w-4" /> {editing.bound_device_id ? 'Reset device access' : 'Device not yet linked'}</Button></div>
      <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button></DialogFooter>
    </form>}</DialogContent></Dialog>
    <AlertDialog open={Boolean(resettingDevice)} onOpenChange={(open) => !open && setResettingDevice(null)}><AlertDialogContent className="max-w-md rounded-2xl"><AlertDialogHeader><div className="mb-2 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><MonitorX className="h-5 w-5" /></div><AlertDialogTitle>Reset linked device?</AlertDialogTitle><AlertDialogDescription>This will unlink <span className="font-medium text-foreground">{resettingDevice?.bound_device_label || 'the current device'}</span> from {resettingDevice?.display_name || resettingDevice?.email}. The next browser used to log in will become the only allowed device.</AlertDialogDescription></AlertDialogHeader>{resettingDevice && <div className="rounded-xl border bg-muted/30 p-3 text-sm text-muted-foreground"><p>Linked IP: {resettingDevice.bound_ip_address || 'Unknown'}</p><p>Last IP: {resettingDevice.last_ip_address || 'Unknown'}</p><p>Last access: {formatDateTime(resettingDevice.last_seen_at)}</p></div>}<AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={resetDevice}>Reset device</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}><AlertDialogContent className="max-w-sm rounded-2xl"><AlertDialogHeader><div className="mb-2 grid h-11 w-11 place-items-center rounded-xl bg-destructive/10 text-destructive"><Trash2 className="h-5 w-5" /></div><AlertDialogTitle>Delete user account?</AlertDialogTitle><AlertDialogDescription>This will permanently delete {deleting?.display_name || deleting?.email} and their login access. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="mt-2"><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => remove(deleting.id, deleting.email)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main></div>;
}
