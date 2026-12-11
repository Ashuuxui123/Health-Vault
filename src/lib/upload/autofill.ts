/**
 * Suggests record details for the "Review record" form.
 *
 * Today this reads only the file names, so nothing leaves the phone. When AI
 * reading is added, write another `DetailsReader` (for example one that calls
 * a Supabase Edge Function with the uploaded file) and point `detailsReader`
 * at it. The review screen already shows a banner for suggested fields and
 * clears it as the person edits them.
 */
import type { Provider, RecordType } from '@/lib/records/model';
import { toIsoDate } from '@/lib/format';

import type { PickedFile, RecordDraft } from './store';

export type Suggestion = Partial<Pick<RecordDraft, 'title' | 'record_type' | 'record_date' | 'provider_id'>>;

export interface DetailsReader {
  read(files: PickedFile[], context: { providers: Provider[] }): Promise<Suggestion>;
}

const TYPE_WORDS: [RegExp, RecordType][] = [
  [/\b(cbc|blood|haemo|hemo|lipid|thyroid|tsh|hba1c|glucose|sugar)/i, 'blood_report'],
  [/\bmri\b/i, 'mri'],
  [/\b(x-?ray|xray|radiograph)/i, 'xray'],
  [/\b(ecg|ekg)\b/i, 'ecg'],
  [/\b(ct|scan|ultrasound|usg|sonography|dicom)/i, 'scan'],
  [/\b(rx|prescription|medicine)/i, 'prescription'],
  [/\b(discharge)/i, 'discharge'],
  [/\b(vaccin|immuni[sz])/i, 'vaccination'],
  [/\b(invoice|bill|receipt)/i, 'invoice'],
  [/\b(lab|report|test|urine|culture|pathology)/i, 'lab_report'],
];

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/** Camera and phone names like IMG_1234 or a UUID say nothing about the record. */
const MEANINGLESS = /^(img|image|photo|pxl|dsc|scan|screenshot|document|doc|file)?[-_ ]?[\d\-_ ]*(p\d+)?$/i;

function baseName(name: string) {
  return name.replace(/\.[a-z0-9]+$/i, '');
}

function words(name: string) {
  return baseName(name).replace(/[_\-.]+/g, ' ');
}

function findDate(text: string): string | undefined {
  // 2025-11-08, 2025_11_08, 20251108
  let m = text.match(/(20\d{2})[-_ ]?(0[1-9]|1[0-2])[-_ ]?(0[1-9]|[12]\d|3[01])/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  // Nov08, Nov 08 2025, 08Nov2025
  m = text.match(/(?:^|[^a-z])(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ _-]?(\d{1,2})(?![\d])(?:[ _-]?(20\d{2}))?/i);
  if (m) {
    const now = new Date();
    const year = m[3] ? Number(m[3]) : now.getFullYear();
    const d = new Date(year, MONTHS[m[1].toLowerCase()], Number(m[2]));
    if (!m[3] && d > now) d.setFullYear(year - 1);
    return toIsoDate(d);
  }
  return undefined;
}

function titleCase(s: string) {
  return s
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length <= 3 && w === w.toUpperCase() ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

/** Reads the type, date, title and hospital from file names like "CBC_Report_Nov08.pdf". */
export const fileNameReader: DetailsReader = {
  async read(files, { providers }) {
    const out: Suggestion = {};
    const named = files.filter((f) => !MEANINGLESS.test(baseName(f.name)));
    const text = named.map((f) => words(f.name)).join(' ');
    if (!text) return out;

    const type = TYPE_WORDS.find(([re]) => re.test(text))?.[1];
    if (type) out.record_type = type;

    const date = findDate(named.map((f) => baseName(f.name)).join(' '));
    if (date) out.record_date = date;

    const provider = providers.find((p) => text.toLowerCase().includes(p.name.toLowerCase()));
    if (provider) out.provider_id = provider.id;

    const first = named[0];
    if (first) {
      const cleaned = words(first.name)
        .replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s?\d{0,2}\b/gi, '')
        .replace(/\b20\d{2}\d{0,4}\b/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned) out.title = titleCase(cleaned);
    }
    return out;
  },
};

/** The reader the app uses. Swap for an AI reader later. */
export const detailsReader: DetailsReader = fileNameReader;
