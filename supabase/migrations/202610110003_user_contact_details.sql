alter table public.profiles
  add column mobile text;

comment on column public.profiles.display_name is 'User full name.';
comment on column public.profiles.mobile is 'User mobile number including optional country code.';
