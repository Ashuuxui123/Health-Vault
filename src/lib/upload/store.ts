/**
 * State for one upload, shared by the Upload tab and the full-screen steps
 * (Scan, Files selected, Review record). The save keeps running if the person
 * leaves the Upload tab.
 */
import { useSyncExternalStore } from 'react';

import { ACCEPTED_MIME, MAX_FILE_BYTES, type RecordType } from '@/lib/records/model';
import { toIsoDate } from '@/lib/format';

export type FileSource = 'scan' | 'camera' | 'gallery' | 'files';

export type PickedFile = {
  id: string;
  uri: string;
  name: string;
  mime: string;
  size: number;
  source: FileSource;
  width?: number;
  height?: number;
  /** Set when the file can't be saved as it is. */
  problem?: { kind: 'type' | 'size'; message: string };
};

export type RecordDraft = {
  title: string;
  record_type: RecordType;
  record_date: string | null;
  provider_id: string | null;
  folder_id: string | null;
  doctor_name: string;
  notes: string;
  is_important: boolean;
};

export type SaveStep = 'uploading' | 'saving' | 'filing' | 'done';

export type SaveJob =
  | { status: 'idle' }
  | {
      status: 'saving' | 'saved' | 'failed';
      step: SaveStep;
      title: string;
      record_type: RecordType;
      providerName: string | null;
      folderName: string | null;
      record_date: string | null;
      pages: number;
      bytesTotal: number;
      bytesDone: number;
      recordId: string | null;
      /** Files already stored (by PickedFile id), so a retry skips them. */
      uploaded: Record<string, string>;
      error?: string;
      offline?: boolean;
    };

type State = {
  files: PickedFile[];
  /** Files turned away on pick (wrong type), for the "can't be added" sheet. */
  rejected: PickedFile[];
  draft: RecordDraft | null;
  /** Which draft fields were filled in for the person, for the review banner. */
  suggested: (keyof RecordDraft)[];
  job: SaveJob;
};

const initial: State = { files: [], rejected: [], draft: null, suggested: [], job: { status: 'idle' } };

let state: State = initial;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function getUploadState() {
  return state;
}

export function useUpload<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
    () => select(state),
  );
}

let seq = 0;
export function newFileId() {
  seq += 1;
  return `f${Date.now().toString(36)}${seq}`;
}

const VIDEO = /^video\//;

/** Checks type and size. Files of the wrong type are rejected outright. */
export function checkFile(f: Omit<PickedFile, 'problem'>): PickedFile {
  const mime = f.mime.toLowerCase();
  if (!(ACCEPTED_MIME as readonly string[]).includes(mime)) {
    const message = VIDEO.test(mime)
      ? 'Video files aren’t supported'
      : `${f.name.split('.').pop()?.toUpperCase() ?? 'This'} files aren’t supported`;
    return { ...f, problem: { kind: 'type', message } };
  }
  if (f.size > MAX_FILE_BYTES) {
    const mb = (f.size / (1024 * 1024)).toFixed(0);
    return { ...f, problem: { kind: 'size', message: `${mb} MB · over the 25 MB limit` } };
  }
  return f;
}

export function blankDraft(): RecordDraft {
  return {
    title: '',
    record_type: 'other',
    record_date: toIsoDate(new Date()),
    provider_id: null,
    folder_id: null,
    doctor_name: '',
    notes: '',
    is_important: false,
  };
}

export const upload = {
  /** Adds picked files. Returns what was accepted and what was turned away. */
  addFiles(picked: Omit<PickedFile, 'problem'>[]) {
    const checked = picked.map(checkFile);
    const rejected = checked.filter((f) => f.problem?.kind === 'type');
    const accepted = checked.filter((f) => f.problem?.kind !== 'type');
    set({ files: [...state.files, ...accepted], rejected: [...state.rejected, ...rejected] });
    return { accepted, rejected };
  },

  removeFile(id: string) {
    set({ files: state.files.filter((f) => f.id !== id) });
  },

  replaceFile(id: string, next: PickedFile) {
    set({ files: state.files.map((f) => (f.id === id ? next : f)) });
  },

  moveFile(id: string, delta: number) {
    const i = state.files.findIndex((f) => f.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= state.files.length) return;
    const files = [...state.files];
    [files[i], files[j]] = [files[j], files[i]];
    set({ files });
  },

  clearRejected() {
    set({ rejected: [] });
  },

  /** Files that are fine to save (no size problem). */
  readyFiles() {
    return state.files.filter((f) => !f.problem);
  },

  /** Keeps only the files that are ready, dropping the rest. */
  dropProblemFiles() {
    set({ files: state.files.filter((f) => !f.problem) });
  },

  setDraft(draft: RecordDraft, suggested: (keyof RecordDraft)[] = state.suggested) {
    set({ draft, suggested });
  },

  updateDraft(patch: Partial<RecordDraft>) {
    if (!state.draft) return;
    set({
      draft: { ...state.draft, ...patch },
      suggested: state.suggested.filter((k) => !(k in patch)),
    });
  },

  setJob(job: SaveJob) {
    set({ job });
  },

  patchJob(patch: Partial<Extract<SaveJob, { status: 'saving' | 'saved' | 'failed' }>>) {
    if (state.job.status === 'idle') return;
    set({ job: { ...state.job, ...patch } });
  },

  /** Starts over: forgets files, draft and any finished save. */
  reset() {
    set(initial);
  },

  /** Clears the picked files and draft but keeps a running save. */
  clearSelection() {
    set({ files: [], rejected: [], draft: null, suggested: [] });
  },
};
