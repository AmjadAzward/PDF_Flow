create unique index profiles_email_unique_idx
  on public.profiles (lower(email));

create unique index profiles_mobile_unique_idx
  on public.profiles (mobile)
  where mobile is not null and mobile <> '';
