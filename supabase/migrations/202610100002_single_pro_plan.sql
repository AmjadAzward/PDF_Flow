alter table public.profiles alter column plan set default 'pro';

update public.profiles
set plan = 'pro'
where plan <> 'pro';
