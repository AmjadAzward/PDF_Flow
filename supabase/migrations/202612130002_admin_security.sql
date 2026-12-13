create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal' = 'aal2', false)
    and exists (select 1 from public.profiles
                where id = auth.uid() and role = 'admin' and status = 'active');
$$;

-- Account writes go through admin-users. Keep self profile reads for enrollment.
revoke insert, update, delete, truncate, references, trigger on public.profiles from anon, authenticated;
revoke all on public.login_rate_limits, public.security_audit_logs from anon, authenticated;
alter table public.deployment_licenses add column changed_by uuid;

create function public.log_license_change() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  actor uuid;
  activity text;
begin
  if tg_op = 'INSERT' then
    actor := new.created_by;
    activity := 'license.issued';
  else
    actor := new.changed_by;
    if old.status = 'revoked' then raise exception 'Revocation is permanent'; end if;
    activity := case when old.status = new.status then 'license.expiry_changed'
      when new.status = 'active' then 'license.activated'
      else 'license.' || new.status end;
  end if;
  insert into public.security_audit_logs(actor_id, actor_email, event_type, details)
    values (actor, (select email from public.profiles where id = actor), activity,
      jsonb_build_object('license_id',new.id,'host',new.host,'expires_at',new.expires_at,
                         'status',new.status));
  return new;
end;
$$;
revoke execute on function public.log_license_change() from public, anon, authenticated;
create trigger audit_license_changes after insert or update of status, expires_at
on public.deployment_licenses for each row execute function public.log_license_change();
