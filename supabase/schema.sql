-- Andheri Haveli — Donations backend (Supabase free tier)
-- Supabase Dashboard > SQL Editor > New query > ye poora paste karke Run karo.

create extension if not exists pgcrypto;

-- ============ TABLE: donations ============
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  donor_instagram text not null check (char_length(donor_instagram) between 1 and 30),
  amount numeric not null check (amount > 0),
  upi_ref text,
  screenshot_path text,
  status text not null default 'pending'
    check (status in ('pending','verified','posted','rejected')),
  admin_note text
);

-- ============ TABLE: admins (sirf tum) ============
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============ RLS ============
alter table public.donations enable row level security;
alter table public.admins enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on public.donations to anon;
grant select, update, delete on public.donations to authenticated;
grant select on public.admins to authenticated;

-- helper: kya logged-in user admin hai?
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

-- anon sirf INSERT kar sakta hai (status hamesha 'pending' rahega)
drop policy if exists donations_anon_insert on public.donations;
create policy donations_anon_insert on public.donations
  for insert to anon with check (status = 'pending');

-- admin (authenticated + admins table mein) sab kuch kar sakta hai
drop policy if exists donations_admin_all on public.donations;
create policy donations_admin_all on public.donations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- admins table: koi policy nahi = default deny (is_admin() definer function hi kaam karta hai)

-- ============ STORAGE: private bucket 'donations' ============
insert into storage.buckets (id, name, public)
values ('donations', 'donations', false)
on conflict (id) do nothing;

drop policy if exists donations_upload on storage.objects;
create policy donations_upload on storage.objects
  for insert to public with check (bucket_id = 'donations');

drop policy if exists donations_admin_read on storage.objects;
create policy donations_admin_read on storage.objects
  for select to authenticated
  using (bucket_id = 'donations' and public.is_admin());

drop policy if exists donations_admin_modify on storage.objects;
create policy donations_admin_modify on storage.objects
  for all to authenticated
  using (bucket_id = 'donations' and public.is_admin())
  with check (bucket_id = 'donations' and public.is_admin());

-- ============ ADMIN USER BANAO (ek baar) ============
-- 1) Dashboard > Authentication > Users > Add user > apna email + mazboot password, "Auto Confirm User" tick
-- 2) Phir neeche wali line mein apna email daal ke Run karo:
/*
insert into public.admins (user_id)
select id from auth.users where email = 'APNA_EMAIL_YAHAN_DAALO@example.com';
*/
-- 3) Authentication > Sign In / Providers > "Allow new users to sign up" OFF kar do.
