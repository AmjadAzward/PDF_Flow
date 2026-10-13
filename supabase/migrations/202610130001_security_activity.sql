alter table public.profiles
  add column bound_device_label text,
  add column bound_browser text,
  add column bound_operating_system text,
  add column bound_device_type text,
  add column bound_ip_address text,
  add column last_ip_address text,
  add column last_seen_at timestamptz;

create table public.security_audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_email text,
  target_id uuid,
  target_email text,
  event_type text not null,
  ip_address text,
  user_agent text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index security_audit_logs_created_at_idx on public.security_audit_logs (created_at desc);
create index security_audit_logs_target_id_idx on public.security_audit_logs (target_id);
alter table public.security_audit_logs enable row level security;

create table public.login_rate_limits (
  identifier text primary key,
  failed_attempts integer not null default 0,
  first_failed_at timestamptz not null default now(),
  locked_until timestamptz,
  last_ip_address text,
  updated_at timestamptz not null default now()
);

alter table public.login_rate_limits enable row level security;

comment on table public.security_audit_logs is 'Security and administrator activity visible only through the protected admin function.';
comment on table public.login_rate_limits is 'Server-managed login throttling state; inaccessible through the public API.';
