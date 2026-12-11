-- Health Vault: records with several pages, manual details, treatment folders.
--
-- Run this once in Supabase, after the initial schema:
-- SQL Editor > New query > paste > Run. It is safe to run again.

-- ---------------------------------------------------------------------------
-- Records: the details people type on "Review record".
-- ---------------------------------------------------------------------------

alter table public.records add column if not exists doctor_name text;
alter table public.records add column if not exists is_important boolean not null default false;
-- Set when a record is deleted, so it can be undone. Deleted records are hidden.
alter table public.records add column if not exists deleted_at timestamptz;

-- Record types used by the app (Review record chips and the Type tab).
alter table public.records drop constraint if exists records_record_type_check;
update public.records set record_type = 'other'
  where record_type not in (
    'blood_report', 'lab_report', 'scan', 'mri', 'xray', 'ecg', 'prescription',
    'discharge', 'vaccination', 'invoice', 'notes', 'other'
  );
alter table public.records add constraint records_record_type_check
  check (record_type in (
    'blood_report', 'lab_report', 'scan', 'mri', 'xray', 'ecg', 'prescription',
    'discharge', 'vaccination', 'invoice', 'notes', 'other'
  ));

create index if not exists records_user_created_idx on public.records (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Record files: the pages of a record (a 3-page scan is three images, or one
-- PDF). The records.file_* columns from the first schema are no longer used.
-- ---------------------------------------------------------------------------

create table if not exists public.record_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  record_id uuid not null references public.records (id) on delete cascade,
  position int not null default 0,
  storage_backend text not null default 'supabase'
    check (storage_backend in ('supabase', 'google_drive')),
  file_path text not null,
  file_name text,
  file_mime text,
  file_size bigint,
  created_at timestamptz not null default now()
);

create index if not exists record_files_record_idx on public.record_files (record_id, position);
create index if not exists record_files_user_idx on public.record_files (user_id);

grant select, insert, update, delete on public.record_files to authenticated;
revoke all on public.record_files from anon;
alter table public.record_files enable row level security;

drop policy if exists "Own rows: read" on public.record_files;
create policy "Own rows: read" on public.record_files for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Own rows: insert" on public.record_files;
create policy "Own rows: insert" on public.record_files for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Own rows: update" on public.record_files;
create policy "Own rows: update" on public.record_files for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Own rows: delete" on public.record_files;
create policy "Own rows: delete" on public.record_files for delete to authenticated
  using ((select auth.uid()) = user_id);

-- A file row may only point at the same user's record.
create or replace function public.check_record_file_link()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.records r where r.id = new.record_id and r.user_id = new.user_id
  ) then
    raise exception 'record does not belong to this user';
  end if;
  return new;
end;
$$;

drop trigger if exists check_record_file_link on public.record_files;
create trigger check_record_file_link before insert or update on public.record_files
  for each row execute function public.check_record_file_link();

-- ---------------------------------------------------------------------------
-- Treatment folders: active or completed, with a short note.
-- ---------------------------------------------------------------------------

alter table public.folders add column if not exists status text not null default 'active';
alter table public.folders drop constraint if exists folders_status_check;
alter table public.folders add constraint folders_status_check
  check (status in ('active', 'completed'));
alter table public.folders add column if not exists description text;

-- ---------------------------------------------------------------------------
-- Storage: allow files up to 25 MB, as the Upload screen says.
-- ---------------------------------------------------------------------------

update storage.buckets set file_size_limit = 25 * 1024 * 1024 where id = 'records';
