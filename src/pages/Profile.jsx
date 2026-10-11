import React from 'react';
import { CalendarDays, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import SiteHeader from '@/components/common/SiteHeader';
import ToolPageHeader from '@/components/common/ToolPageHeader';
import { useAuth } from '@/lib/AuthContext';

function Detail({ icon: Icon, label, value }) {
  return <div className="flex min-h-20 items-center gap-3 rounded-2xl border bg-background p-4">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
    <span className="min-w-0"><span className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span><span className="mt-1 block whitespace-nowrap text-sm font-medium sm:text-base">{value}</span></span>
  </div>;
}

export default function Profile() {
  const { user, profile, isAdmin } = useAuth();
  return <div className="min-h-screen bg-background"><SiteHeader /><main className="mx-auto max-w-4xl px-5 pb-24 pt-14">
    <ToolPageHeader icon={UserRound} title="My profile" description="View your PdfFlow account information and access period." />
    <section className="mt-10 rounded-3xl border bg-card p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-4 border-b pb-6">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><UserRound className="h-7 w-7" /></span>
        <div className="min-w-0"><p className="text-lg font-semibold uppercase tracking-wider text-primary sm:text-xl">{isAdmin ? 'Administrator' : 'User account'}</p></div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Detail icon={UserRound} label="Full name" value={profile?.display_name || 'Not provided'} />
        <Detail icon={Mail} label="Email" value={user?.email || 'Unavailable'} />
        <Detail icon={Phone} label="Mobile" value={profile?.mobile || 'Not provided'} />
        <Detail icon={ShieldCheck} label="Status" value={profile?.status === 'active' ? 'Active' : profile?.status || 'Unavailable'} />
        <Detail icon={UserRound} label="Role" value={isAdmin ? 'Administrator' : 'User'} />
        {isAdmin ? <Detail icon={CalendarDays} label="Account duration" value="No expiry" /> : <>
          <Detail icon={CalendarDays} label="Start date" value={profile?.starts_at || 'Not assigned'} />
          <Detail icon={CalendarDays} label="Expiry date" value={profile?.expires_at || 'Not assigned'} />
        </>}
      </div>
    </section>
  </main></div>;
}
