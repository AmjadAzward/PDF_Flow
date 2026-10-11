export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function addDays(date, days) {
  if (!date) return '';
  const value = new Date(`${date}T00:00:00`);
  value.setDate(value.getDate() + days);
  return new Date(value.getTime() - value.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function accountAccessError(profile) {
  if (!profile || profile.role === 'admin') return null;
  if (profile.status !== 'active') return 'This account has been suspended. Contact the administrator.';
  const today = todayIso();
  if (profile.starts_at && today < profile.starts_at) return `This account becomes active on ${profile.starts_at}.`;
  if (profile.expires_at && today >= profile.expires_at) return `This account expired on ${profile.expires_at}. Contact the administrator to renew access.`;
  return null;
}
