/** Search, filters, sorting and grouping for the Records tab. */
import { formatLongMonthYear, fromIsoDate } from '@/lib/format';

import type { HealthRecord, RecordType } from './model';

export type SortKey = 'newest' | 'oldest' | 'name';
export type DateRange = '30d' | '6m' | 'year';

export type RecordFilters = {
  query: string;
  sort: SortKey;
  types: RecordType[];
  providers: string[];
  folder: string | null;
  date: DateRange | null;
};

export const NO_FILTERS: RecordFilters = {
  query: '',
  sort: 'newest',
  types: [],
  providers: [],
  folder: null,
  date: null,
};

export const SORT_LABELS: Record<SortKey, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  name: 'Name A–Z',
};

export const DATE_LABELS: Record<DateRange, string> = {
  '30d': 'Last 30 days',
  '6m': 'Last 6 months',
  year: 'This year',
};

/** Number of filters in use, for the badge on the filter button. Sort and search don't count. */
export function activeFilterCount(f: RecordFilters) {
  return f.types.length + f.providers.length + (f.folder ? 1 : 0) + (f.date ? 1 : 0);
}

/** The date a record is filed under: its record date, or when it was added. */
export function recordDate(r: HealthRecord): Date {
  return r.record_date ? fromIsoDate(r.record_date) : new Date(r.created_at);
}

function since(range: DateRange, now = new Date()): Date {
  const d = new Date(now);
  if (range === '30d') d.setDate(d.getDate() - 30);
  else if (range === '6m') d.setMonth(d.getMonth() - 6);
  else return new Date(now.getFullYear(), 0, 1);
  return d;
}

export function applyFilters(records: HealthRecord[], f: RecordFilters): HealthRecord[] {
  const q = f.query.trim().toLowerCase();
  const from = f.date ? since(f.date) : null;
  const out = records.filter((r) => {
    if (f.types.length && !f.types.includes(r.record_type)) return false;
    if (f.providers.length && !(r.provider_id && f.providers.includes(r.provider_id))) return false;
    if (f.folder && r.folder_id !== f.folder) return false;
    if (from && recordDate(r) < from) return false;
    if (q) {
      const hay = [r.title, r.provider?.name, r.folder?.name, r.doctor_name, r.notes, ...r.tags]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  return sortRecords(out, f.sort);
}

export function sortRecords(records: HealthRecord[], sort: SortKey) {
  const copy = [...records];
  if (sort === 'name') return copy.sort((a, b) => a.title.localeCompare(b.title));
  const dir = sort === 'newest' ? -1 : 1;
  return copy.sort(
    (a, b) =>
      dir * (recordDate(a).getTime() - recordDate(b).getTime()) ||
      dir * a.created_at.localeCompare(b.created_at),
  );
}

export type RecordSection = { key: string; title: string; records: HealthRecord[] };

/**
 * Groups records for the All tab: "Pinned" (marked important) first, then by
 * month ("This month", "October 2025"). Name sort is a single A–Z group.
 */
export function groupRecords(records: HealthRecord[], sort: SortKey, now = new Date()): RecordSection[] {
  const pinned = records.filter((r) => r.is_important);
  const rest = records.filter((r) => !r.is_important);
  const sections: RecordSection[] = [];
  if (pinned.length) sections.push({ key: 'pinned', title: 'Pinned', records: pinned });
  if (sort === 'name') {
    if (rest.length) sections.push({ key: 'all', title: 'A–Z', records: rest });
    return sections;
  }
  const thisMonth = `${now.getFullYear()}-${now.getMonth()}`;
  for (const r of rest) {
    const d = recordDate(r);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const title = key === thisMonth ? 'This month' : formatLongMonthYear(d);
    const last = sections[sections.length - 1];
    if (last && last.key === key) last.records.push(r);
    else sections.push({ key, title, records: [r] });
  }
  return sections;
}
