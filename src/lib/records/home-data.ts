/** Home screen numbers and lists, worked out from the signed-in user's records. */
import { useMemo } from 'react';

import { HomeImages } from '@/data/home';
import { useAuth } from '@/lib/auth';
import { formatDate, plural } from '@/lib/format';

import { recordDate } from './filter';
import { useFolders, useProviders, useRecords } from './hooks';
import { RECORD_TYPES, folderImage, type HealthRecord } from './model';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Running total of records over the last `bars` weeks, scaled to 0.1–1, so
 * the little bar charts rise as the vault grows. Flat at 0.1 when empty.
 */
function growth(records: HealthRecord[], bars: number, pick: (r: HealthRecord) => boolean = () => true) {
  const now = Date.now();
  const week = 7 * 864e5;
  const added = records.filter(pick).map((r) => new Date(r.created_at).getTime());
  const totals = Array.from({ length: bars }, (_, i) => {
    const end = now - (bars - 1 - i) * week;
    return added.filter((t) => t <= end).length;
  });
  const max = Math.max(...totals, 1);
  return totals.map((n) => 0.1 + 0.9 * (n / max));
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function useHomeData() {
  const { session } = useAuth();
  const records = useRecords();
  const providers = useProviders();
  const folders = useFolders();

  return useMemo(() => {
    const all = records.data ?? [];
    const now = new Date();
    const meta = session?.user.user_metadata as { full_name?: string } | undefined;
    const firstName =
      meta?.full_name?.trim().split(/\s+/)[0] ?? session?.user.email?.split('@')[0] ?? 'there';

    const addedThisMonth = all.filter((r) => {
      const c = new Date(r.created_at);
      return c.getMonth() === now.getMonth() && c.getFullYear() === now.getFullYear();
    }).length;
    const activeFolders = (folders.data ?? []).filter((f) => f.status === 'active').length;
    const providerList = providers.data ?? [];

    const recent = [...all]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 2)
      .map((r) => ({
        id: r.id,
        title: r.title,
        source: r.provider?.name ?? RECORD_TYPES[r.record_type].label,
        date: formatDate(r.record_date ?? r.created_at),
        image: RECORD_TYPES[r.record_type].image,
      }));

    const providerItems = providerList
      .map((p) => {
        const mine = all.filter((r) => r.provider_id === p.id);
        return {
          id: p.id,
          name: p.name,
          count: plural(mine.length, p.kind === 'lab' ? 'report' : 'record'),
          n: mine.length,
          image: p.kind === 'lab' ? HomeImages.diagnostics : HomeImages.hospital,
          trend: growth(all, 12, (r) => r.provider_id === p.id),
        };
      })
      .sort((a, b) => b.n - a.n)
      .slice(0, 3);

    const folderItems = [...(folders.data ?? [])]
      .sort((a, b) => (a.status === b.status ? b.updated_at.localeCompare(a.updated_at) : a.status === 'active' ? -1 : 1))
      .slice(0, 4)
      .map((f) => ({
        id: f.id,
        name: f.name,
        count: plural(all.filter((r) => r.folder_id === f.id).length, 'record'),
        image: folderImage(f.name),
      }));

    const lastRecord = all.reduce<Date | null>((d, r) => {
      const rd = recordDate(r);
      return !d || rd > d ? rd : d;
    }, null);

    return {
      loading: records.isPending,
      error: records.error,
      firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1),
      greeting: greeting(now),
      dateLabel: `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`,
      totalRecords: all.length,
      lastRecord,
      stats: [
        {
          key: 'records' as const,
          label: 'Records',
          value: String(all.length).padStart(2, '0'),
          caption: `${addedThisMonth} added this month`,
          trend: growth(all, 20),
        },
        {
          key: 'hospitals' as const,
          label: 'Hospitals',
          value: String(providerList.length).padStart(2, '0'),
          caption: `${plural(activeFolders, 'active treatment')}`,
          trend: growth(all, 20, (r) => Boolean(r.provider_id)),
        },
      ],
      recent,
      providers: { total: providerList.length, items: providerItems },
      folders: folderItems,
    };
  }, [records.data, records.isPending, records.error, providers.data, folders.data, session]);
}
