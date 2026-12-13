create table public.deployment_licenses (
  id uuid primary key default gen_random_uuid(),
  host text not null check (length(host) between 1 and 253),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null check (expires_at > created_at),
  status text not null default 'active' check (status in ('active','paused','revoked')),
  builds bigint not null default 0,
  last_build_at timestamptz
);
alter table public.deployment_licenses enable row level security;
revoke all on public.deployment_licenses from public, anon, authenticated;
grant select, insert, update on public.deployment_licenses to service_role;

-- Authorize and record each successful build in the same transaction.
create function public.authorize_pdf_build(p_hash text, p_host text)
returns table(id uuid, host text, expires_at timestamptz)
language sql security invoker set search_path = '' as $$
  update public.deployment_licenses as l
     set builds = builds + 1, last_build_at = now()
   where l.key_hash = p_hash and l.host = p_host
     and l.status = 'active' and l.expires_at > now()
  returning l.id, l.host, l.expires_at;
$$;
revoke execute on function public.authorize_pdf_build(text,text) from public, anon, authenticated;
grant execute on function public.authorize_pdf_build(text,text) to service_role;
