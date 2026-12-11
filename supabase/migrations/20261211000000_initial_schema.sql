-- Health Vault: initial schema.
--
-- One Supabase project serves every user. Row-level security (RLS) on every
-- table means each signed-in person can only read and change their own rows,
-- and their own files in the private `records` bucket.
--
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It is safe to run again.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles: one row per user, created automatically on sign-up.
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_path text,
  -- Where this user's files are kept. Google Drive is a later option.
  storage_backend text not null default 'supabase'
    check (storage_backend in ('supabase', 'google_drive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Providers: hospitals, labs, clinics and doctors.
-- ---------------------------------------------------------------------------

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  kind text not null default 'hospital'
    check (kind in ('hospital', 'lab', 'clinic', 'doctor', 'pharmacy', 'other')),
  phone text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Folders: Blood reports, Cardiology, General check-up and the user's own.
-- ---------------------------------------------------------------------------

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Records: one uploaded document (PDF, scan or photo) and what AI read from it.
-- ---------------------------------------------------------------------------

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  folder_id uuid references public.folders (id) on delete set null,
  provider_id uuid references public.providers (id) on delete set null,
  title text not null,
  record_type text not null default 'other'
    check (record_type in ('lab_report', 'scan', 'prescription', 'discharge', 'invoice', 'vaccination', 'other')),
  record_date date,
  -- The file itself. `file_path` is the Storage path, or a Drive file id later.
  storage_backend text not null default 'supabase'
    check (storage_backend in ('supabase', 'google_drive')),
  file_path text,
  file_name text,
  file_mime text,
  file_size bigint,
  -- Filled in by the AI reader, then checked by the user on "Review & tag".
  ai_status text not null default 'none'
    check (ai_status in ('none', 'pending', 'done', 'failed')),
  ai_summary text,
  key_values jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists records_user_date_idx on public.records (user_id, record_date desc);
create index if not exists records_folder_idx on public.records (folder_id);
create index if not exists records_provider_idx on public.records (provider_id);
create index if not exists providers_user_idx on public.providers (user_id);
create index if not exists folders_user_idx on public.folders (user_id);

-- ---------------------------------------------------------------------------
-- Medical ID: one per user.
-- ---------------------------------------------------------------------------

create table if not exists public.medical_ids (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  date_of_birth date,
  sex text,
  blood_group text,
  height_cm numeric,
  weight_kg numeric,
  allergies text[] not null default '{}',
  conditions text[] not null default '{}',
  medications text[] not null default '{}',
  -- [{ "name": "...", "relation": "...", "phone": "..." }]
  emergency_contacts jsonb not null default '[]'::jsonb,
  organ_donor boolean,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Share links: a revocable, expiring link to some records for a doctor.
-- The link is opened through a server function later, never by direct table
-- access, so the owner-only policies below stay in place.
-- ---------------------------------------------------------------------------

create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  label text,
  record_ids uuid[] not null default '{}',
  include_medical_id boolean not null default false,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists share_links_user_idx on public.share_links (user_id);

-- ---------------------------------------------------------------------------
-- AI usage: requests per user per day, for the daily cap. Only the server
-- function writes it; users can read their own count.
-- ---------------------------------------------------------------------------

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  requests int not null default 0,
  primary key (user_id, day)
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'providers', 'folders', 'records', 'medical_ids'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Table access for the app. Newer Supabase projects don't expose new tables
-- automatically, so grant signed-in users access here; RLS below still limits
-- them to their own rows. Signed-out visitors (anon) get nothing.
-- ---------------------------------------------------------------------------

grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.providers, public.folders, public.records, public.medical_ids, public.share_links
  to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.ai_usage to authenticated;
revoke all
  on public.profiles, public.providers, public.folders, public.records,
     public.medical_ids, public.share_links, public.ai_usage
  from anon;

-- ---------------------------------------------------------------------------
-- Row-level security: owner only.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.providers enable row level security;
alter table public.folders enable row level security;
alter table public.records enable row level security;
alter table public.medical_ids enable row level security;
alter table public.share_links enable row level security;
alter table public.ai_usage enable row level security;

-- profiles: keyed by id
drop policy if exists "Own profile: read" on public.profiles;
create policy "Own profile: read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Own profile: update" on public.profiles;
create policy "Own profile: update" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Tables keyed by user_id get the same four policies.
do $$
declare
  t text;
begin
  foreach t in array array['providers', 'folders', 'records', 'medical_ids', 'share_links'] loop
    execute format('drop policy if exists "Own rows: read" on public.%I', t);
    execute format(
      'create policy "Own rows: read" on public.%I for select to authenticated
       using ((select auth.uid()) = user_id)', t);

    execute format('drop policy if exists "Own rows: insert" on public.%I', t);
    execute format(
      'create policy "Own rows: insert" on public.%I for insert to authenticated
       with check ((select auth.uid()) = user_id)', t);

    execute format('drop policy if exists "Own rows: update" on public.%I', t);
    execute format(
      'create policy "Own rows: update" on public.%I for update to authenticated
       using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);

    execute format('drop policy if exists "Own rows: delete" on public.%I', t);
    execute format(
      'create policy "Own rows: delete" on public.%I for delete to authenticated
       using ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

-- ai_usage: read only
drop policy if exists "Own usage: read" on public.ai_usage;
create policy "Own usage: read" on public.ai_usage
  for select to authenticated using ((select auth.uid()) = user_id);

-- A record may only point at the same user's folder and provider.
create or replace function public.check_record_links()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.folder_id is not null and not exists (
    select 1 from public.folders f where f.id = new.folder_id and f.user_id = new.user_id
  ) then
    raise exception 'folder does not belong to this user';
  end if;
  if new.provider_id is not null and not exists (
    select 1 from public.providers p where p.id = new.provider_id and p.user_id = new.user_id
  ) then
    raise exception 'provider does not belong to this user';
  end if;
  return new;
end;
$$;

drop trigger if exists check_record_links on public.records;
create trigger check_record_links before insert or update on public.records
  for each row execute function public.check_record_links();

-- ---------------------------------------------------------------------------
-- Storage: private `records` bucket. Each user's files live under a folder
-- named by their user id: records/<user id>/<file>.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'records',
  'records',
  false,
  20 * 1024 * 1024, -- 20 MB per file
  array['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Own files: read" on storage.objects;
create policy "Own files: read" on storage.objects
  for select to authenticated
  using (bucket_id = 'records' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Own files: upload" on storage.objects;
create policy "Own files: upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'records' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Own files: update" on storage.objects;
create policy "Own files: update" on storage.objects
  for update to authenticated
  using (bucket_id = 'records' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'records' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Own files: delete" on storage.objects;
create policy "Own files: delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'records' and (storage.foldername(name))[1] = (select auth.uid())::text);
