alter table public.profiles drop column expires_at;

alter table public.profiles
  add column expires_at date default (current_date + 30);

update public.profiles
set expires_at = starts_at + 30;

alter table public.profiles alter column expires_at set not null;

comment on column public.profiles.expires_at is 'User membership expiry date; administrators may extend it in 30-day increments.';
