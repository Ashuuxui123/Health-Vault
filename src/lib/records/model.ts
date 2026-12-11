/**
 * Record, provider and folder shapes as the app uses them, plus the record
 * types and their art. Rows come from Supabase (see ./api.ts).
 */
import type { ImageProps } from 'expo-image';

type ImageSource = ImageProps['source'];

export type RecordType =
  | 'blood_report'
  | 'lab_report'
  | 'scan'
  | 'mri'
  | 'xray'
  | 'ecg'
  | 'prescription'
  | 'discharge'
  | 'vaccination'
  | 'invoice'
  | 'notes'
  | 'other';

const art = {
  blood: require('@/assets/images/types/blood.png'),
  mri: require('@/assets/images/types/mri.png'),
  xray: require('@/assets/images/types/xray.png'),
  ecg: require('@/assets/images/types/ecg.png'),
  prescription: require('@/assets/images/types/prescription.png'),
  lab: require('@/assets/images/types/lab.png'),
  notes: require('@/assets/images/types/notes.png'),
  vaccination: require('@/assets/images/types/vaccination.png'),
  checkup: require('@/assets/images/types/checkup.png'),
  orthopedic: require('@/assets/images/types/orthopedic.png'),
} satisfies Record<string, ImageSource>;

export const TypeArt = art;

export type RecordTypeInfo = {
  label: string;
  /** Plural, for the Type tab ("Blood Reports"). */
  plural: string;
  image: ImageSource;
  /** Tag colours on record rows and the detail header. */
  tint: { bg: string; fg: string };
};

const pink = { bg: '#FDE8EC', fg: '#D33A4E' };
const blue = { bg: '#E3EEFC', fg: '#2563EB' };
const teal = { bg: '#E0F4F1', fg: '#0F766E' };
const violet = { bg: '#EEE9FC', fg: '#6D4AD8' };
const grey = { bg: '#EEF1F5', fg: '#4D5B6B' };

export const RECORD_TYPES: Record<RecordType, RecordTypeInfo> = {
  blood_report: { label: 'Blood report', plural: 'Blood Reports', image: art.blood, tint: pink },
  lab_report: { label: 'Lab report', plural: 'Lab Reports', image: art.lab, tint: violet },
  scan: { label: 'Scan', plural: 'Scans', image: art.mri, tint: blue },
  mri: { label: 'MRI scan', plural: 'MRI Scans', image: art.mri, tint: blue },
  xray: { label: 'X-ray', plural: 'X-Rays', image: art.xray, tint: blue },
  ecg: { label: 'ECG', plural: 'ECG', image: art.ecg, tint: pink },
  prescription: { label: 'Prescription', plural: 'Prescriptions', image: art.prescription, tint: teal },
  discharge: { label: 'Discharge summary', plural: 'Discharge Summaries', image: art.notes, tint: violet },
  vaccination: { label: 'Vaccination', plural: 'Vaccinations', image: art.vaccination, tint: blue },
  invoice: { label: 'Bill or invoice', plural: 'Bills & Invoices', image: art.notes, tint: grey },
  notes: { label: 'Notes', plural: 'Notes', image: art.notes, tint: violet },
  other: { label: 'Other', plural: 'Other', image: art.notes, tint: grey },
};

/** Shown first on "Review record"; the rest sit behind "More". */
export const PRIMARY_RECORD_TYPES: RecordType[] = [
  'blood_report',
  'scan',
  'prescription',
  'lab_report',
  'notes',
];

export const ALL_RECORD_TYPES = Object.keys(RECORD_TYPES) as RecordType[];

export type ProviderKind = 'hospital' | 'lab' | 'clinic' | 'doctor' | 'pharmacy' | 'other';

export type Provider = {
  id: string;
  name: string;
  kind: ProviderKind;
  created_at: string;
};

export type FolderStatus = 'active' | 'completed';

export type Folder = {
  id: string;
  name: string;
  icon: string | null;
  status: FolderStatus;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type RecordFile = {
  id: string;
  record_id: string;
  position: number;
  storage_backend: 'supabase' | 'google_drive';
  file_path: string;
  file_name: string | null;
  file_mime: string | null;
  file_size: number | null;
};

/** A key value on a report, e.g. Haemoglobin 13.8 g/dL. Filled by hand today, AI later. */
export type KeyValue = {
  name: string;
  value: string;
  unit?: string;
  flag?: 'normal' | 'low' | 'high';
};

export type HealthRecord = {
  id: string;
  title: string;
  record_type: RecordType;
  record_date: string | null;
  provider_id: string | null;
  folder_id: string | null;
  doctor_name: string | null;
  notes: string | null;
  is_important: boolean;
  tags: string[];
  key_values: KeyValue[];
  ai_status: 'none' | 'pending' | 'done' | 'failed';
  ai_summary: string | null;
  created_at: string;
  updated_at: string;
  provider: Pick<Provider, 'id' | 'name' | 'kind'> | null;
  folder: Pick<Folder, 'id' | 'name' | 'status'> | null;
  files: RecordFile[];
};

/** Folder art by name, falling back to the notes icon. */
export function folderImage(name: string): ImageSource {
  const n = name.toLowerCase();
  if (/cardio|heart|ecg/.test(n)) return art.ecg;
  if (/ortho|bone|physio|knee|spine/.test(n)) return art.orthopedic;
  if (/check|annual|general/.test(n)) return art.checkup;
  if (/blood|thyroid|diabet|sugar/.test(n)) return art.blood;
  if (/vaccin|immun/.test(n)) return art.vaccination;
  if (/scan|mri|radiol|neuro/.test(n)) return art.mri;
  return art.notes;
}

export function isLabKind(kind: ProviderKind) {
  return kind === 'lab';
}

export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export const ACCEPTED_MIME = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/heic',
  'image/heif',
  'image/webp',
] as const;
