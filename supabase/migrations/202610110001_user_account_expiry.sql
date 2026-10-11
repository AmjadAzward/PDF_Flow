alter table public.profiles
  add column starts_at date not null default current_date,
  add column expires_at date generated always as (starts_at + 30) stored;

comment on column public.profiles.starts_at is 'First active day for a regular user account.';
comment on column public.profiles.expires_at is 'Automatically calculated as 30 days after starts_at.';
