/**
 * Opening, sharing and saving a record's files. Files are private, so each
 * action first gets a short-lived signed link from storage.
 */
import { useQuery } from '@tanstack/react-query';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { fileStorage } from '@/lib/file-storage';

import type { RecordFile } from './model';

const TEN_MINUTES = 10 * 60;

/** Signed view links for a record's pages, refreshed before they expire. */
export function useFileUrls(files: RecordFile[] | undefined) {
  const paths = (files ?? []).map((f) => f.file_path);
  return useQuery({
    queryKey: ['file-urls', ...paths],
    queryFn: async () => {
      const urls = await Promise.all(paths.map((p) => fileStorage.getViewUrl(p, TEN_MINUTES)));
      return Object.fromEntries(paths.map((p, i) => [p, urls[i]])) as Record<string, string>;
    },
    enabled: paths.length > 0,
    staleTime: (TEN_MINUTES - 60) * 1000,
    refetchInterval: (TEN_MINUTES - 60) * 1000,
  });
}

export const isImage = (f: RecordFile) => (f.file_mime ?? '').startsWith('image/');
export const isPdf = (f: RecordFile) => f.file_mime === 'application/pdf';

async function downloadToCache(f: RecordFile) {
  const { File, Paths, Directory } = await import('expo-file-system');
  const dir = new Directory(Paths.cache, 'records');
  if (!dir.exists) dir.create({ intermediates: true });
  const name = (f.file_name ?? `${f.id}`).replace(/[^\w.\-]+/g, '_');
  const target = new File(dir, `${f.id.slice(0, 8)}-${name}`);
  if (target.exists) return target;
  const url = await fileStorage.getViewUrl(f.file_path, TEN_MINUTES);
  return File.downloadFileAsync(url, target);
}

/** Opens a file in the phone's own viewer (PDFs), or a browser tab on web. */
export async function openFile(f: RecordFile) {
  if (Platform.OS === 'web') {
    const url = await fileStorage.getViewUrl(f.file_path, TEN_MINUTES);
    window.open(url, '_blank', 'noopener');
    return;
  }
  const { File } = await import('expo-file-system');
  const local = await downloadToCache(f);
  if (await File.canPreview(local).catch(() => false)) {
    await File.preview(local, { title: f.file_name ?? undefined });
    return;
  }
  if (Platform.OS === 'ios') {
    const url = await fileStorage.getViewUrl(f.file_path, TEN_MINUTES);
    await WebBrowser.openBrowserAsync(url);
    return;
  }
  await Sharing.shareAsync(local.uri, { mimeType: f.file_mime ?? undefined, dialogTitle: f.file_name ?? undefined });
}

/**
 * Hands the file to the system share sheet, where people can send it or
 * "Save to Files". On web, downloads it.
 */
export async function shareFile(f: RecordFile) {
  if (Platform.OS === 'web') {
    const url = await fileStorage.getViewUrl(f.file_path, TEN_MINUTES);
    const blob = await (await fetch(url)).blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = f.file_name ?? 'record';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    return;
  }
  const local = await downloadToCache(f);
  await Sharing.shareAsync(local.uri, {
    mimeType: f.file_mime ?? undefined,
    UTI: f.file_mime === 'application/pdf' ? 'com.adobe.pdf' : undefined,
    dialogTitle: f.file_name ?? undefined,
  });
}

/** Shares every page, one after another (the share sheet takes one file at a time). */
export async function shareAll(files: RecordFile[]) {
  for (const f of files) await shareFile(f);
}
