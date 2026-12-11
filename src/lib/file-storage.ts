/**
 * Where uploaded documents live. Screens talk to this interface only, so a
 * Google Drive backend can be added later without touching them.
 */
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { RECORDS_BUCKET, supabase } from '@/lib/supabase';

export type StoredFile = {
  /** Backend-specific path or id, saved on the record row as `file_path`. */
  path: string;
  /** Which backend holds the file, saved as `storage_backend`. */
  backend: FileStorageBackend;
};

export type FileStorageBackend = 'supabase' | 'google_drive';

export interface FileStorage {
  readonly backend: FileStorageBackend;
  /** Upload a local file (a `file://` or `blob:` uri) for the signed-in user. */
  upload(localUri: string, fileName: string, contentType: string): Promise<StoredFile>;
  /** A short-lived URL for viewing or downloading the file. */
  getViewUrl(path: string, expiresInSeconds?: number): Promise<string>;
  remove(path: string): Promise<void>;
}

/** The bytes of a picked file: a `file://` uri on a phone, a `blob:` or `data:` uri on web. */
async function readBytes(localUri: string): Promise<ArrayBuffer> {
  if (Platform.OS === 'web' || !localUri.startsWith('file:')) {
    return (await fetch(localUri)).arrayBuffer();
  }
  return new File(localUri).arrayBuffer();
}

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured. See docs/supabase-setup.md.');
  return supabase;
}

/** Files in the private `records` bucket, under a folder named by the user's id. */
export const supabaseFileStorage: FileStorage = {
  backend: 'supabase',

  async upload(localUri, fileName, contentType) {
    const client = requireClient();
    const { data: auth } = await client.auth.getUser();
    if (!auth.user) throw new Error('Sign in before uploading.');

    const safeName = fileName.replace(/[^\w.\-]+/g, '_');
    const path = `${auth.user.id}/${Date.now()}-${safeName}`;
    const body = await readBytes(localUri);

    const { error } = await client.storage
      .from(RECORDS_BUCKET)
      .upload(path, body, { contentType, upsert: false });
    if (error) throw error;
    return { path, backend: 'supabase' };
  },

  async getViewUrl(path, expiresInSeconds = 60 * 10) {
    const { data, error } = await requireClient()
      .storage.from(RECORDS_BUCKET)
      .createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  },

  async remove(path) {
    const { error } = await requireClient().storage.from(RECORDS_BUCKET).remove([path]);
    if (error) throw error;
  },
};

/** The storage the app uses today. Google Drive can be chosen per user later. */
export const fileStorage: FileStorage = supabaseFileStorage;
