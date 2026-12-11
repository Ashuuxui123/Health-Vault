const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** A `YYYY-MM-DD` string for a local date. */
export function toIsoDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Parses `YYYY-MM-DD` as a local date (not UTC midnight). */
export function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function isValidIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = fromIsoDate(s);
  return toIsoDate(d) === s;
}

/** "Nov 08, 2025" */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'No date';
  const d = iso.length === 10 ? fromIsoDate(iso) : new Date(iso);
  return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
}

/** "Nov 08" */
export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = iso.length === 10 ? fromIsoDate(iso) : new Date(iso);
  return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`;
}

/** "Nov 2025" */
export function formatMonthYear(d: Date): string {
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "October 2025" */
export function formatLongMonthYear(d: Date): string {
  return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Today, 9:42 AM", "Yesterday, 6:10 PM" or "Nov 08, 2025" */
export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const sameDay = (a: Date, b: Date) => toIsoDate(a) === toIsoDate(b);
  if (sameDay(d, now)) return `Today, ${time}`;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return `Yesterday, ${time}`;
  return formatDate(iso);
}

/** "2.4 MB", "820 KB" */
export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/** "PDF", "JPG" from a mime type or file name. */
export function fileKind(mime: string | null | undefined, name?: string | null): string {
  const m = (mime ?? '').toLowerCase();
  if (m === 'application/pdf') return 'PDF';
  if (m === 'image/jpeg' || m === 'image/jpg') return 'JPG';
  if (m === 'image/png') return 'PNG';
  if (m === 'image/heic' || m === 'image/heif') return 'HEIC';
  if (m === 'image/webp') return 'WEBP';
  const ext = name?.split('.').pop();
  return ext && ext !== name ? ext.toUpperCase() : 'FILE';
}
