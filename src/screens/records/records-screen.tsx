import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView } from '@/components/glass-view';
import { SearchIcon } from '@/components/icons';
import {
  BuildingIcon,
  ChevronDownIcon,
  ChevronRightLineIcon,
  CloseIcon,
  FlaskIcon,
  PlusIcon,
  SlidersIcon,
} from '@/components/line-icons';
import { GroupRow, RecordRow } from '@/components/record-row';
import { TAB_BAR_CLEARANCE } from '@/components/tab-bar';
import { Chip, GlassIconButton, PrimaryButton, SecondaryButton, SkyBackground } from '@/components/ui';
import { Colors, Fonts, Radius, Shadows, Spacing, Type } from '@/constants/theme';
import { formatShortDate, plural } from '@/lib/format';
import {
  NO_FILTERS,
  activeFilterCount,
  applyFilters,
  groupRecords,
  recordDate,
  SORT_LABELS,
  DATE_LABELS,
  type RecordFilters,
} from '@/lib/records/filter';
import { useFolders, useProviders, useRecords, useUpdateFolder } from '@/lib/records/hooks';
import {
  ALL_RECORD_TYPES,
  RECORD_TYPES,
  folderImage,
  type Folder,
  type HealthRecord,
  type RecordType,
} from '@/lib/records/model';

import { FilterSheet } from './filter-sheet';
import { NewFolderSheet } from './new-folder-sheet';

const mascot = require('@/assets/images/upload/mascot-saved.png');

type Tab = 'all' | 'providers' | 'type' | 'treatments';
const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'providers', label: 'Providers' },
  { key: 'type', label: 'Type' },
  { key: 'treatments', label: 'Treatments' },
];

/** Records tab (Figma "Records / All, Providers, Type, Treatments, Filter & sort, No results"). */
export function RecordsScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ provider?: string; type?: string; folder?: string; tab?: string; focus?: string }>();
  const records = useRecords();
  const { data: providers = [] } = useProviders();
  const { data: folders = [] } = useFolders();

  const [tab, setTab] = useState<Tab>('all');
  const [filters, setFilters] = useState<RecordFilters>(NO_FILTERS);
  const [sheet, setSheet] = useState<null | 'filter' | 'folder'>(null);

  // Links from Home ("View all", a provider, a folder) arrive as params.
  const paramKey = [params.provider, params.folder, params.type, params.tab].join('|');
  const [seenParams, setSeenParams] = useState('');
  if (paramKey !== seenParams) {
    setSeenParams(paramKey);
    if (params.provider) {
      setFilters({ ...NO_FILTERS, providers: [params.provider] });
      setTab('all');
    } else if (params.folder) {
      setFilters({ ...NO_FILTERS, folder: params.folder });
      setTab('all');
    } else if (params.type) {
      setFilters({ ...NO_FILTERS, types: [params.type as RecordType] });
      setTab('all');
    } else if (params.tab && TABS.some((t) => t.key === params.tab)) {
      setTab(params.tab as Tab);
    }
  }

  const all = useMemo(() => records.data ?? [], [records.data]);
  const shown = useMemo(() => applyFilters(all, filters), [all, filters]);
  const nFilters = activeFilterCount(filters);
  const filtering = nFilters > 0 || filters.query.trim() !== '';

  function showAll(patch: Partial<RecordFilters>) {
    setFilters({ ...NO_FILTERS, ...patch });
    setTab('all');
  }

  const activeChips: { key: string; label: string; remove: () => void }[] = [
    ...filters.providers.map((id) => ({
      key: `p${id}`,
      label: providers.find((p) => p.id === id)?.name ?? 'Provider',
      remove: () => setFilters((f) => ({ ...f, providers: f.providers.filter((x) => x !== id) })),
    })),
    ...(filters.folder
      ? [
          {
            key: 'folder',
            label: folders.find((x) => x.id === filters.folder)?.name ?? 'Folder',
            remove: () => setFilters((f) => ({ ...f, folder: null })),
          },
        ]
      : []),
    ...(filters.date
      ? [{ key: 'date', label: DATE_LABELS[filters.date], remove: () => setFilters((f) => ({ ...f, date: null })) }]
      : []),
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.titleRow}>
          <View style={{ gap: 2 }}>
            <Text style={[Type.eyebrow, { color: Colors.textOnDarkMuted }]}>Your Health Vault</Text>
            <Text style={styles.title}>Records</Text>
          </View>
          <GlassIconButton label="Add a record" onPress={() => router.navigate('/upload')}>
            <PlusIcon color={Colors.white} size={20} strokeWidth={2.2} />
          </GlassIconButton>
        </View>

        <View style={styles.searchRow}>
          <GlassView variant="field" style={styles.search}>
            <SearchIcon />
            <TextInput
              value={filters.query}
              onChangeText={(query) => setFilters((f) => ({ ...f, query }))}
              placeholder="SEARCH RECORDS"
              placeholderTextColor={Colors.slateSearch}
              style={styles.searchInput}
              returnKeyType="search"
              autoFocus={params.focus === 'search'}
              accessibilityLabel="Search records"
              onFocus={() => setTab('all')}
            />
            {filters.query ? (
              <Pressable
                onPress={() => setFilters((f) => ({ ...f, query: '' }))}
                hitSlop={8}
                accessibilityLabel="Clear search"
                style={styles.clear}>
                <CloseIcon size={10} color={Colors.textSecondary} strokeWidth={3} />
              </Pressable>
            ) : null}
          </GlassView>
          <GlassIconButton label="Filter and sort" badge={nFilters} onPress={() => setSheet('filter')}>
            <SlidersIcon color={Colors.navy} size={20} />
          </GlassIconButton>
        </View>

        <GlassView variant="field" style={styles.segments}>
          {TABS.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t.key }}
              style={[styles.segment, tab === t.key && styles.segmentOn]}>
              <Text style={[styles.segmentText, tab === t.key && styles.segmentTextOn]}>{t.label}</Text>
            </Pressable>
          ))}
        </GlassView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: TAB_BAR_CLEARANCE + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={records.isRefetching} onRefresh={() => void records.refetch()} />}>
        {records.isPending ? (
          <ActivityIndicator color={Colors.white} style={{ marginTop: Spacing.xxl }} />
        ) : records.isError ? (
          <Empty
            title="Couldn’t load your records"
            copy={records.error instanceof Error ? records.error.message : 'Check your connection and try again.'}
            primary={{ label: 'Try again', onPress: () => records.refetch() }}
          />
        ) : all.length === 0 && tab !== 'treatments' ? (
          <Empty
            title="Your vault is empty"
            copy="Upload a report, scan or prescription and it will show up here."
            primary={{ label: 'Upload a record', onPress: () => router.navigate('/upload') }}
          />
        ) : tab === 'all' ? (
          <AllTab
            records={shown}
            total={all.length}
            filters={filters}
            setFilters={setFilters}
            activeChips={activeChips}
            filtering={filtering}
            onOpenSort={() => setSheet('filter')}
            onUpload={() => router.navigate('/upload')}
          />
        ) : tab === 'providers' ? (
          <ProvidersTab records={all} providers={providers} onOpen={(id) => showAll({ providers: [id] })} />
        ) : tab === 'type' ? (
          <TypeTab records={all} onOpen={(t) => showAll({ types: [t] })} />
        ) : (
          <TreatmentsTab
            records={all}
            folders={folders}
            onOpen={(id) => showAll({ folder: id })}
            onNew={() => setSheet('folder')}
          />
        )}
      </ScrollView>

      {sheet === 'filter' ? (
        <FilterSheet
        visible
        onClose={() => setSheet(null)}
        filters={filters}
        records={all}
        providers={providers}
        onApply={(f) => {
          setFilters(f);
          setTab('all');
          setSheet(null);
        }}
        />
      ) : null}
      <NewFolderSheet visible={sheet === 'folder'} onClose={() => setSheet(null)} />
    </View>
  );
}

function ListHeader({ left, right, onRight }: { left: string; right?: string; onRight?: () => void }) {
  return (
    <View style={styles.listHeader}>
      <Text style={[Type.eyebrow, { color: Colors.textSecondary }]}>{left}</Text>
      {right ? (
        <Pressable onPress={onRight} disabled={!onRight} style={styles.sortButton} accessibilityRole="button">
          <Text style={styles.sortText}>{right}</Text>
          {onRight ? <ChevronDownIcon size={14} color={Colors.text} strokeWidth={2.2} /> : null}
        </Pressable>
      ) : null}
    </View>
  );
}

function SectionHeader({ title, count }: { title: string; count: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionCount}>{count}</Text>
    </View>
  );
}

function AllTab({
  records,
  total,
  filters,
  setFilters,
  activeChips,
  filtering,
  onOpenSort,
  onUpload,
}: {
  records: HealthRecord[];
  total: number;
  filters: RecordFilters;
  setFilters: (f: RecordFilters | ((f: RecordFilters) => RecordFilters)) => void;
  activeChips: { key: string; label: string; remove: () => void }[];
  filtering: boolean;
  onOpenSort: () => void;
  onUpload: () => void;
}) {
  const sections = groupRecords(records, filters.sort);
  const presentTypes = ALL_RECORD_TYPES.filter((t) => records.some((r) => r.record_type === t) || filters.types.includes(t));

  return (
    <View style={{ gap: Spacing.md }}>
      {activeChips.length ? (
        <View style={styles.chipsWrap}>
          {activeChips.map((c) => (
            <Chip key={c.key} label={c.label} selected onRemove={c.remove} />
          ))}
        </View>
      ) : null}

      {records.length === 0 ? (
        <Empty
          art
          title="No records match"
          copy="Try another keyword or clear the filters. If it isn’t in your vault yet, just upload it."
          secondary={{ label: 'Clear filters', onPress: () => setFilters(NO_FILTERS) }}
          primary={{ label: 'Upload a record', onPress: onUpload, navy: true }}
        />
      ) : (
        <>
          <ListHeader
            left={filtering ? `${records.length} of ${plural(total, 'record')}` : plural(total, 'record')}
            right={SORT_LABELS[filters.sort]}
            onRight={onOpenSort}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeChips}>
            <Chip
              label="All types"
              selected={filters.types.length === 0}
              onPress={() => setFilters((f) => ({ ...f, types: [] }))}
            />
            {presentTypes.map((t) => (
              <Chip
                key={t}
                label={RECORD_TYPES[t].label}
                selected={filters.types.includes(t)}
                icon={<Image source={RECORD_TYPES[t].image} style={{ width: 18, height: 18 }} contentFit="contain" />}
                onPress={() =>
                  setFilters((f) => ({
                    ...f,
                    types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t],
                  }))
                }
              />
            ))}
          </ScrollView>
          {sections.map((s) => (
            <View key={s.key} style={{ gap: Spacing.md }}>
              <SectionHeader title={s.title} count={plural(s.records.length, 'record')} />
              {s.records.map((r) => (
                <RecordRow
                  key={r.id}
                  record={r}
                  onPress={() => router.push({ pathname: '/record/[id]', params: { id: r.id } })}
                />
              ))}
            </View>
          ))}
        </>
      )}
    </View>
  );
}

function ProvidersTab({
  records,
  providers,
  onOpen,
}: {
  records: HealthRecord[];
  providers: { id: string; name: string; kind: string }[];
  onOpen: (id: string) => void;
}) {
  const stats = providers
    .map((p) => {
      const mine = records.filter((r) => r.provider_id === p.id);
      const last = mine.reduce<Date | null>((d, r) => {
        const rd = recordDate(r);
        return !d || rd > d ? rd : d;
      }, null);
      return { ...p, count: mine.length, last };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const labs = stats.filter((p) => p.kind === 'lab');
  const hospitals = stats.filter((p) => p.kind !== 'lab');

  if (providers.length === 0) {
    return (
      <Empty
        title="No hospitals or labs yet"
        copy="Pick or add a hospital or lab when you upload a record, and it will show up here."
        primary={{ label: 'Upload a record', onPress: () => router.navigate('/upload') }}
      />
    );
  }

  const section = (title: string, items: typeof stats, lab: boolean) =>
    items.length ? (
      <View style={{ gap: Spacing.md }}>
        <SectionHeader title={title} count={lab ? plural(items.length, 'lab') : `${items.length} connected`} />
        {items.map((p) => (
          <GroupRow
            key={p.id}
            icon={lab ? <FlaskIcon size={24} color={Colors.blue} /> : <BuildingIcon size={24} color={Colors.blue} />}
            title={p.name}
            subtitle={`${plural(p.count, 'record')}${p.last ? ` · Last ${lab ? 'test' : 'visit'} ${formatShortDate(p.last.toISOString())}` : ''}`}
            count={p.count}
            onPress={() => onOpen(p.id)}
          />
        ))}
      </View>
    ) : null;

  return (
    <View style={{ gap: Spacing.lg }}>
      <ListHeader
        left={[hospitals.length && plural(hospitals.length, 'hospital'), labs.length && plural(labs.length, 'lab')]
          .filter(Boolean)
          .join(' · ')}
        right="Most records"
      />
      {section('Hospitals & clinics', hospitals, false)}
      {section('Labs & diagnostics', labs, true)}
    </View>
  );
}

function TypeTab({ records, onOpen }: { records: HealthRecord[]; onOpen: (t: RecordType) => void }) {
  const types = ALL_RECORD_TYPES.map((t) => ({ t, n: records.filter((r) => r.record_type === t).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => RECORD_TYPES[a.t].plural.localeCompare(RECORD_TYPES[b.t].plural));
  return (
    <View style={{ gap: Spacing.md }}>
      <ListHeader left={plural(types.length, 'record type')} right="A–Z" />
      <View style={styles.grid}>
        {types.map(({ t, n }) => (
          <Pressable
            key={t}
            onPress={() => onOpen(t)}
            accessibilityRole="button"
            accessibilityLabel={`${RECORD_TYPES[t].plural}, ${plural(n, 'record')}`}
            style={({ pressed }) => [styles.typeCard, Shadows.cardSmall, pressed && { opacity: 0.85 }]}>
            <View style={styles.typeCardTop}>
              <Image source={RECORD_TYPES[t].image} style={{ width: 48, height: 48 }} contentFit="contain" />
              <ChevronRightLineIcon size={18} color={Colors.textSecondary} />
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.typeName}>{RECORD_TYPES[t].plural}</Text>
              <Text style={styles.typeCount}>{plural(n, 'record')}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function TreatmentsTab({
  records,
  folders,
  onOpen,
  onNew,
}: {
  records: HealthRecord[];
  folders: Folder[];
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const update = useUpdateFolder();
  const sorted = [...folders].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const active = sorted.filter((f) => f.status === 'active');
  const done = sorted.filter((f) => f.status === 'completed');

  function options(f: Folder) {
    const next = f.status === 'active' ? 'completed' : 'active';
    Alert.alert(f.name, undefined, [
      {
        text: next === 'completed' ? 'Mark as completed' : 'Mark as active',
        onPress: () => update.mutate({ id: f.id, patch: { status: next } }),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  const section = (title: string, items: Folder[], count: string) =>
    items.length ? (
      <View style={{ gap: Spacing.md }}>
        <SectionHeader title={title} count={count} />
        {items.map((f) => {
          const n = records.filter((r) => r.folder_id === f.id).length;
          return (
            <GroupRow
              key={f.id}
              icon={<Image source={folderImage(f.name)} style={{ width: 40, height: 40 }} contentFit="contain" />}
              title={f.name}
              subtitle={[plural(n, 'record'), f.description].filter(Boolean).join(' · ')}
              count={n}
              onPress={() => onOpen(f.id)}
              onLongPress={() => options(f)}
            />
          );
        })}
      </View>
    ) : null;

  return (
    <View style={{ gap: Spacing.lg }}>
      <ListHeader left={plural(folders.length, 'treatment folder')} right="Recently updated" />
      {folders.length === 0 ? (
        <Text style={styles.hint}>
          Group records by treatment, like Cardiology or Physiotherapy. Add one here or while you upload.
        </Text>
      ) : null}
      {section('Active', active, `${active.length} ongoing`)}
      {section('Completed', done, plural(done.length, 'folder'))}
      <Pressable onPress={onNew} style={styles.newFolder} accessibilityRole="button">
        <PlusIcon size={20} color={Colors.text} strokeWidth={2} />
        <Text style={styles.newFolderText}>New treatment folder</Text>
      </Pressable>
      {folders.length ? <Text style={styles.hint}>Long press a folder to mark it active or completed.</Text> : null}
    </View>
  );
}

function Empty({
  title,
  copy,
  primary,
  secondary,
  art,
}: {
  title: string;
  copy: string;
  primary?: { label: string; onPress: () => void; navy?: boolean };
  secondary?: { label: string; onPress: () => void };
  art?: boolean;
}): ReactNode {
  return (
    <View style={styles.empty}>
      <Image source={mascot} style={{ width: art ? 170 : 130, height: art ? 170 : 130 }} contentFit="contain" />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyCopy}>{copy}</Text>
      <View style={styles.emptyButtons}>
        {secondary ? <SecondaryButton label={secondary.label} small onPress={secondary.onPress} /> : null}
        {primary ? (
          primary.navy ? (
            <SecondaryButton label={primary.label} small tone="navy" onPress={primary.onPress} />
          ) : (
            <PrimaryButton label={primary.label} small onPress={primary.onPress} />
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.screen, gap: Spacing.md, paddingBottom: Spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: Fonts.medium, fontSize: 28, color: Colors.white },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  search: {
    flex: 1,
    height: 48,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  searchInput: {
    flex: 1,
    height: 46,
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.text,
    letterSpacing: 0.3,
    // No focus ring on web; the glass field already shows where you are typing.
    outlineStyle: 'none',
  } as object,
  clear: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DCE2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segments: { flexDirection: 'row', borderRadius: Radius.round, padding: 4 },
  segment: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: Colors.white, ...Shadows.activeTab },
  segmentText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.slate },
  segmentTextOn: { fontFamily: Fonts.semiBold, color: Colors.text },
  content: { paddingHorizontal: Spacing.screen, paddingTop: Spacing.xs },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.text },
  typeChips: { gap: Spacing.sm, paddingRight: Spacing.screen },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  sectionTitle: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.text },
  sectionCount: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  typeCard: {
    width: '47.8%',
    minHeight: 146,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'space-between',
  },
  typeCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  typeName: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.text },
  typeCount: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  newFolder: {
    height: 56,
    borderRadius: Radius.lg - 4,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#B8C0CC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  newFolderText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.text },
  hint: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18, color: Colors.textSecondary, textAlign: 'center' },
  empty: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.xl, paddingHorizontal: Spacing.lg },
  emptyTitle: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text, textAlign: 'center', marginTop: Spacing.sm },
  emptyCopy: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20, color: Colors.textSecondary, textAlign: 'center' },
  emptyButtons: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
});
