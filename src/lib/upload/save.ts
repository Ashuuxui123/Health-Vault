/**
 * Saves the reviewed record: creates the row, uploads each page to private
 * storage and links it. Progress goes to the upload store, so the Upload tab
 * can show it. A failed save can be retried; pages already stored are skipped.
 */
import type { QueryClient } from '@tanstack/react-query';

import { fileStorage } from '@/lib/file-storage';
import * as api from '@/lib/records/api';
import { keys } from '@/lib/records/hooks';

import { getUploadState, upload, type PickedFile, type RecordDraft } from './store';

function isNetworkError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  return /network|fetch|offline|timed? ?out|connection/i.test(msg);
}

function describe(e: unknown) {
  if (isNetworkError(e)) return 'Your connection dropped. Your files are still on this phone.';
  const msg = e instanceof Error ? e.message : String(e);
  if (/payload too large|exceeded the maximum/i.test(msg)) return 'A file is larger than 25 MB.';
  if (/mime|content type/i.test(msg)) return 'One of the files is a type Health Vault can’t store.';
  return msg || 'Something went wrong while saving.';
}

/** Begins saving the current draft and ready files. */
export function startSave(
  draft: RecordDraft,
  files: PickedFile[],
  names: { provider: string | null; folder: string | null },
  qc: QueryClient,
) {
  upload.setJob({
    status: 'saving',
    step: 'uploading',
    title: draft.title.trim(),
    record_type: draft.record_type,
    providerName: names.provider,
    folderName: names.folder,
    record_date: draft.record_date,
    pages: files.length,
    bytesTotal: files.reduce((n, f) => n + f.size, 0),
    bytesDone: 0,
    recordId: null,
    uploaded: {},
  });
  void run(draft, files, qc);
}

/** Tries again from where the last attempt stopped. */
export function retrySave(qc: QueryClient) {
  const { draft, files, job } = getUploadState();
  if (!draft || job.status !== 'failed') return;
  upload.patchJob({ status: 'saving', error: undefined, offline: false });
  void run(draft, files.filter((f) => !f.problem), qc);
}

/** Gives up on a failed save and removes anything already stored. */
export async function discardSave(qc: QueryClient) {
  const { job } = getUploadState();
  if (job.status !== 'idle' && job.recordId) {
    await api.purgeRecord(job.recordId, Object.values(job.uploaded)).catch(() => undefined);
    qc.invalidateQueries({ queryKey: keys.records });
  }
  upload.reset();
}

async function run(draft: RecordDraft, files: PickedFile[], qc: QueryClient) {
  try {
    let recordId = currentJob()?.recordId ?? null;
    if (!recordId) {
      const created = await api.createRecord({
        title: draft.title.trim(),
        record_type: draft.record_type,
        record_date: draft.record_date,
        provider_id: draft.provider_id,
        folder_id: draft.folder_id,
        doctor_name: draft.doctor_name.trim() || null,
        notes: draft.notes.trim() || null,
        is_important: draft.is_important,
      });
      recordId = created.id;
      upload.patchJob({ recordId });
    }

    for (const [position, file] of files.entries()) {
      const job = currentJob();
      if (!job) return;
      if (job.uploaded[file.id]) continue;
      upload.patchJob({ step: 'uploading' });
      const stored = await fileStorage.upload(file.uri, file.name, file.mime);
      await api.addRecordFile({
        record_id: recordId,
        position,
        storage_backend: stored.backend,
        file_path: stored.path,
        file_name: file.name,
        file_mime: file.mime,
        file_size: file.size,
      });
      const after = currentJob();
      upload.patchJob({
        bytesDone: (after?.bytesDone ?? 0) + file.size,
        uploaded: { ...after?.uploaded, [file.id]: stored.path },
      });
    }

    upload.patchJob({ step: 'filing' });
    await qc.invalidateQueries({ queryKey: keys.records });
    upload.patchJob({ status: 'saved', step: 'done' });
    upload.clearSelection();
  } catch (e) {
    upload.patchJob({ status: 'failed', error: describe(e), offline: isNetworkError(e) });
  }
}

function currentJob() {
  const { job } = getUploadState();
  return job.status === 'idle' ? null : job;
}
