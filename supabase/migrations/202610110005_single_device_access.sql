alter table public.profiles
  add column bound_device_id text,
  add column device_bound_at timestamptz;

comment on column public.profiles.bound_device_id is 'Browser device identifier allowed to use this non-admin account.';
comment on column public.profiles.device_bound_at is 'Time the account was first bound to its allowed device.';
