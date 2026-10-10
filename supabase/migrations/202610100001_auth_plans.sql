create type public.app_role as enum ('admin', 'user');
create type public.app_plan as enum ('plus', 'pro');
create type public.account_status as enum ('active', 'suspended', 'invited');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role public.app_role not null default 'user',
  plan public.app_plan not null default 'plus',
  status public.account_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and status = 'active');
$$;

create policy "users read own profile" on public.profiles for select using (id = auth.uid());
create policy "admins read profiles" on public.profiles for select using (public.is_admin());
create policy "admins update profiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, coalesce(new.email, ''), new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- After registering the owner, run this once in the SQL editor:
-- update public.profiles set role = 'admin', plan = 'pro' where email = 'YOUR_ADMIN_EMAIL';
