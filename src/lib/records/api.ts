/**
 * Supabase reads and writes for records, providers and folders. Row-level
 * security limits every query to the signed-in user's own rows.
 */
import { fileStorage } from '@/lib/file-storage';
import { supabase } from '@/lib/supabase';

import type {
  Folder,
  FolderStatus,
  HealthRecord,
  KeyValue,
  Provider,
  ProviderKind,
  RecordType,
} from './model';

function db() {
  if (!supabase) throw new Error('Supabase is not configured. See docs/supabase-setup.md.');
  return supabase;
}

const RECORD_SELECT = `
  id, title, record_type, record_date, provider_id, folder_id, doctor_name, notes,
  is_important, tags, key_values, ai_status, ai_summary, created_at, updated_at,
  provider:providers ( id, name, kind ),
  folder:folders ( id, name, status ),
  files:record_files ( id, record_id, position, storage_backend, file_path, file_name, file_mime, file_size )
`;

function normalise(row: any): HealthRecord {
  return {
    ...row,
    key_values: Array.isArray(row.key_values) ? row.key_values : [],
    tags: row.tags ?? [],
    files: [...(row.files ?? [])].sort((a, b) => a.position - b.position),
  };
}

export async function listRecords(): Promise<HealthRecord[]> {
  const { data, error } = await db()
    .from('records')
    .select(RECORD_SELECT)
    .is('deleted_at', null)
    .order('record_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(normalise);
}

export async function getRecord(id: string): Promise<HealthRecord | null> {
  const { data, error } = await db()
    .from('records')
    .select(RECORD_SELECT)
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data ? normalise(data) : null;
}

export type RecordInput = {
  title: string;
  record_type: RecordType;
  record_date: string | null;
  provider_id: string | null;
  folder_id: string | null;
  doctor_name: string | null;
  notes: string | null;
  is_important: boolean;
  key_values?: KeyValue[];
};

export async function createRecord(input: RecordInput): Promise<{ id: string }> {
  const { data, error } = await db().from('records').insert(input).select('id').single();
  if (error) throw error;
  return data;
}

export async function updateRecord(id: string, patch: Partial<RecordInput>) {
  const { error } = await db().from('records').update(patch).eq('id', id);
  if (error) throw error;
}

/** Hides the record. `restoreRecord` brings it back (the Undo on the toast). */
export async function softDeleteRecord(id: string) {
  const { error } = await db()
    .from('records')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function restoreRecord(id: string) {
  const { error } = await db().from('records').update({ deleted_at: null }).eq('id', id);
  if (error) throw error;
}

/** Removes a record and its files for good. Used when an upload is abandoned. */
export async function purgeRecord(id: string, filePaths: string[]) {
  await Promise.all(filePaths.map((p) => fileStorage.remove(p).catch(() => undefined)));
  const { error } = await db().from('records').delete().eq('id', id);
  if (error) throw error;
}

export async function addRecordFile(file: {
  record_id: string;
  position: number;
  storage_backend: 'supabase' | 'google_drive';
  file_path: string;
  file_name: string;
  file_mime: string;
  file_size: number;
}) {
  const { error } = await db().from('record_files').insert(file);
  if (error) throw error;
}

export async function listProviders(): Promise<Provider[]> {
  const { data, error } = await db()
    .from('providers')
    .select('id, name, kind, created_at')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createProvider(name: string, kind: ProviderKind): Promise<Provider> {
  const { data, error } = await db()
    .from('providers')
    .insert({ name: name.trim(), kind })
    .select('id, name, kind, created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function listFolders(): Promise<Folder[]> {
  const { data, error } = await db()
    .from('folders')
    .select('id, name, icon, status, description, created_at, updated_at')
    .order('sort_order')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createFolder(input: {
  name: string;
  status?: FolderStatus;
  description?: string | null;
}): Promise<Folder> {
  const { data, error } = await db()
    .from('folders')
    .insert({ ...input, name: input.name.trim() })
    .select('id, name, icon, status, description, created_at, updated_at')
    .single();
  if (error) throw error;
  return data;
}

export async function updateFolder(
  id: string,
  patch: Partial<Pick<Folder, 'name' | 'status' | 'description'>>,
) {
  const { error } = await db().from('folders').update(patch).eq('id', id);
  if (error) throw error;
}
