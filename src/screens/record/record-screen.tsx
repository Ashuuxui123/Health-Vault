import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FolderSheet } from '@/components/fields/record-pickers';
import { GlassView } from '@/components/glass-view';
import {
  ChevronRightLineIcon,
  DownloadIcon,
  ExpandIcon,
  FileTextIcon,
  FolderLineIcon,
  MoreIcon,
  ShareIcon,
  TrashIcon,
  ListCheckIcon,
} from '@/components/line-icons';
import { ArtTile, Tag } from '@/components/record-row';
import { showToast } from '@/components/toast';
import {
  GlassIconButton,
  ListRow,
  Panel,
  ScreenHeader,
  SecondaryButton,
  Sheet,
  SkyBackground,
} from '@/components/ui';
import { Colors, Fonts, Radius, Shadows, Spacing, Type } from '@/constants/theme';
import { fileKind, formatBytes, formatDate, formatTimestamp, plural } from '@/lib/format';
import { isImage, shareFile, useFileUrls } from '@/lib/records/files';
import { useDeleteRecord, useRecord, useRestoreRecord, useUpdateRecord } from '@/lib/records/hooks';
import { RECORD_TYPES, type HealthRecord, type KeyValue } from '@/lib/records/model';

const trash = <TrashIcon size={26} color={Colors.dangerText} />;

/** Figma "View / 1 · Record detail" with its sheets (2–9). */
export function RecordScreen({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const { data: record, isPending, isError, error, refetch } = useRecord(id);
  const [sheet, setSheet] = useState<null | 'more' | 'move' | 'delete'>(null);
  const update = useUpdateRecord();
  const del = useDeleteRecord();
  const restore = useRestoreRecord();
  const [working, setWorking] = useState(false);

  async function run(label: string, fn: () => Promise<void>) {
    setSheet(null);
    setWorking(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert(`Couldn’t ${label}`, e instanceof Error ? e.message : String(e));
    } finally {
      setWorking(false);
    }
  }

  const header = (
    <View style={{ paddingTop: insets.top }}>
      <ScreenHeader
        title="Record"
        right={
          record ? (
            <>
              {record.files.length ? (
                <GlassIconButton label="Share" onPress={() => run('share', () => shareFile(record.files[0]))}>
                  <ShareIcon color={Colors.white} size={18} />
                </GlassIconButton>
              ) : null}
              <GlassIconButton label="More actions" onPress={() => setSheet('more')}>
                <MoreIcon color={Colors.white} size={20} />
              </GlassIconButton>
            </>
          ) : null
        }
      />
    </View>
  );

  if (isPending || isError || !record) {
    return (
      <View style={styles.root}>
        <StatusBar style="light" />
        <SkyBackground />
        {header}
        <View style={styles.center}>
          {isPending ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Text style={styles.missingTitle}>{isError ? 'Couldn’t load this record' : 'Record not found'}</Text>
              <Text style={styles.missingCopy}>
                {isError ? (error instanceof Error ? error.message : '') : 'It may have been deleted.'}
              </Text>
              {isError ? <SecondaryButton label="Try again" small onPress={() => refetch()} /> : null}
            </>
          )}
        </View>
      </View>
    );
  }

  const type = RECORD_TYPES[record.record_type];
  const totalSize = record.files.reduce((n, f) => n + (f.file_size ?? 0), 0);
  const kinds = [...new Set(record.files.map((f) => fileKind(f.file_mime, f.file_name)))].join(' + ');
  const pagesLabel = plural(record.files.length, 'page');
  const openViewer = () => router.push({ pathname: '/record/[id]/view', params: { id: record.id } });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Spacing.xxl + insets.bottom }]}
        showsVerticalScrollIndicator={false}>
        <GlassView variant="field" style={styles.hero}>
          <ArtTile image={type.image} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.heroTitle}>{record.title}</Text>
            <Text style={styles.heroMeta}>
              {[record.provider?.name, formatDate(record.record_date)].filter(Boolean).join(' · ')}
            </Text>
            <View style={styles.tags}>
              <Tag label={type.label} tint={type.tint} />
              {record.files.length ? (
                <Tag label={`${kinds} · ${pagesLabel}`} tint={{ bg: Colors.blueSoft, fg: Colors.blue }} />
              ) : null}
              {record.is_important ? <Tag label="Pinned" tint={{ bg: '#FFF1D6', fg: Colors.warningText }} /> : null}
            </View>
          </View>
        </GlassView>

        {record.files.length ? (
          <Pressable onPress={openViewer} accessibilityRole="button" accessibilityLabel="View document">
            <GlassView variant="field" style={styles.docCard}>
              <DocThumb record={record} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.docTitle}>View document</Text>
                <Text style={styles.heroMeta}>
                  {pagesLabel} · {formatBytes(totalSize)}
                </Text>
                <View style={styles.linkRow}>
                  <ExpandIcon size={14} color={Colors.blue} strokeWidth={2} />
                  <Text style={styles.link}>Open full screen</Text>
                </View>
              </View>
              <ChevronRightLineIcon size={18} color={Colors.textSecondary} />
            </GlassView>
          </Pressable>
        ) : null}

        {record.key_values.length ? <KeyValues values={record.key_values} /> : null}

        <View style={{ gap: Spacing.md }}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Details</Text>
            <Pressable
              onPress={() => router.push({ pathname: '/record/[id]/edit', params: { id: record.id } })}
              hitSlop={8}
              accessibilityRole="button">
              <Text style={[Type.link, { color: Colors.blue }]}>EDIT</Text>
            </Pressable>
          </View>
          <Panel>
            <DetailRow
              label="Hospital or lab"
              value={record.provider?.name ?? 'Not set'}
              link={Boolean(record.provider)}
              onPress={
                record.provider
                  ? () => router.navigate({ pathname: '/records', params: { provider: record.provider!.id } })
                  : undefined
              }
            />
            <DetailRow label="Doctor" value={record.doctor_name || 'Not set'} />
            <DetailRow label="Date of record" value={formatDate(record.record_date)} />
            <DetailRow
              label="Treatment folder"
              value={record.folder?.name ?? 'None'}
              link={Boolean(record.folder)}
              onPress={
                record.folder
                  ? () => router.navigate({ pathname: '/records', params: { folder: record.folder!.id } })
                  : () => setSheet('move')
              }
            />
            <DetailRow label="Uploaded" value={formatTimestamp(record.created_at)} last />
          </Panel>
          {record.notes ? (
            <Panel style={{ padding: Spacing.lg, gap: 6 }}>
              <Text style={styles.detailLabel}>Notes</Text>
              <Text style={styles.notes}>{record.notes}</Text>
            </Panel>
          ) : null}
        </View>

        <Pressable onPress={() => setSheet('delete')} style={[styles.deleteButton, Shadows.cardSmall]} accessibilityRole="button">
          <Text style={styles.deleteText}>Delete record</Text>
        </Pressable>
      </ScrollView>

      {working ? (
        <View style={styles.working} pointerEvents="none">
          <ActivityIndicator color={Colors.navy} />
        </View>
      ) : null}

      <Sheet visible={sheet === 'more'} onClose={() => setSheet(null)} title={record.title}>
        <Panel>
          {record.files.length ? (
            <ListRow
              icon={<FileTextIcon size={20} color={Colors.blue} />}
              title="Open document"
              subtitle={`${pagesLabel} · ${kinds}`}
              right={<ChevronRightLineIcon size={16} color={Colors.textSecondary} />}
              onPress={() => {
                setSheet(null);
                openViewer();
              }}
            />
          ) : null}
          {record.files.length ? (
            <ListRow
              icon={<DownloadIcon size={20} color={Colors.blue} />}
              title="Save a copy"
              subtitle="Save to Files or another app"
              right={<ChevronRightLineIcon size={16} color={Colors.textSecondary} />}
              onPress={() => run('save a copy', () => shareFile(record.files[0]))}
            />
          ) : null}
          <ListRow
            icon={<ListCheckIcon size={20} color={Colors.blue} />}
            title="Edit details"
            subtitle="Name, type, hospital, date and notes"
            right={<ChevronRightLineIcon size={16} color={Colors.textSecondary} />}
            onPress={() => {
              setSheet(null);
              router.push({ pathname: '/record/[id]/edit', params: { id: record.id } });
            }}
          />
          <ListRow
            icon={<FolderLineIcon size={20} color={Colors.blue} />}
            title="Move to folder"
            subtitle={record.folder ? `Currently in ${record.folder.name}` : 'Not in a folder'}
            right={<ChevronRightLineIcon size={16} color={Colors.textSecondary} />}
            onPress={() => setSheet('move')}
            last
          />
        </Panel>
        <Panel>
          <ListRow
            icon={<TrashIcon size={20} color={Colors.dangerText} />}
            title="Delete record"
            danger
            onPress={() => setSheet('delete')}
            last
          />
        </Panel>
      </Sheet>

      <FolderSheet
        visible={sheet === 'move'}
        onClose={() => setSheet(null)}
        title="Move to folder"
        intro={
          record.provider
            ? `Pick where this record should live. It stays filed under ${record.provider.name} too.`
            : 'Pick where this record should live.'
        }
        selectedId={record.folder_id}
        onSelect={(f) =>
          run('move it', async () => {
            await update.mutateAsync({ id: record.id, patch: { folder_id: f?.id ?? null } });
            showToast(f ? `Moved to ${f.name}` : 'Removed from folder');
          })
        }
      />

      <Sheet visible={sheet === 'delete'} onClose={() => setSheet(null)} cancelLabel={null}>
        <View style={{ alignItems: 'center', gap: Spacing.md }}>
          <View style={styles.trashCircle}>{trash}</View>
          <Text style={styles.deleteTitle}>Delete this record?</Text>
          <Text style={styles.deleteCopy}>
            {record.title}
            {record.files.length ? ` and its ${pagesLabel}` : ''} will be removed. You can undo this right after.
          </Text>
        </View>
        <SecondaryButton
          label="Delete record"
          tone="danger"
          busy={del.isPending}
          onPress={() =>
            run('delete it', async () => {
              await del.mutateAsync(record.id);
              if (router.canGoBack()) router.back();
              else router.navigate('/records');
              showToast('Record deleted', { label: 'Undo', onPress: () => restore.mutate(record.id) });
            })
          }
        />
        <SecondaryButton label="Cancel" tone="grey" onPress={() => setSheet(null)} />
      </Sheet>
    </View>
  );
}

function DocThumb({ record }: { record: HealthRecord }) {
  const first = record.files[0];
  const { data: urls } = useFileUrls(first && isImage(first) ? [first] : []);
  const url = first ? urls?.[first.file_path] : undefined;
  return (
    <View style={styles.thumb}>
      {url ? (
        <Image source={{ uri: url }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <View style={{ padding: 10, gap: 5 }}>
          {[0.8, 1, 0.9, 1, 0.6, 0.85].map((w, i) => (
            <View key={i} style={[styles.thumbLine, { width: `${w * 100}%` }]} />
          ))}
        </View>
      )}
    </View>
  );
}

function KeyValues({ values }: { values: KeyValue[] }) {
  const flagStyle = {
    normal: { bg: '#E3F4EA', fg: '#15803D', label: 'Normal' },
    low: { bg: '#FDEBD8', fg: '#B45309', label: 'Low' },
    high: { bg: '#FDE4E4', fg: '#C2410C', label: 'High' },
  };
  return (
    <View style={{ gap: Spacing.md }}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Key values</Text>
        <Text style={[Type.eyebrow, { color: Colors.textSecondary }]}>{values.length} found</Text>
      </View>
      <Panel>
        {values.map((v, i) => {
          const f = v.flag ? flagStyle[v.flag] : null;
          return (
            <View key={`${v.name}${i}`} style={[styles.detailRow, i < values.length - 1 && styles.detailBorder]}>
              <Text style={[styles.detailLabel, { flex: 1 }]}>{v.name}</Text>
              {f ? (
                <View style={[styles.flag, { backgroundColor: f.bg }]}>
                  <Text style={[styles.flagText, { color: f.fg }]}>{f.label}</Text>
                </View>
              ) : null}
              <Text style={styles.detailValue}>
                {v.value}
                {v.unit ? ` ${v.unit}` : ''}
              </Text>
            </View>
          );
        })}
      </Panel>
    </View>
  );
}

function DetailRow({
  label,
  value,
  link,
  onPress,
  last,
}: {
  label: string;
  value: ReactNode;
  link?: boolean;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.detailRow, !last && styles.detailBorder]}
      accessibilityRole={onPress ? 'button' : undefined}>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
        <Text style={[styles.detailValue, link && { color: Colors.blue }]} numberOfLines={1}>
          {value}
        </Text>
        {onPress ? <ChevronRightLineIcon size={16} color={Colors.textSecondary} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.xl },
  missingTitle: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.text },
  missingCopy: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.lg + 4, paddingTop: Spacing.sm },
  hero: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg, alignItems: 'center' },
  heroTitle: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text },
  heroMeta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  docCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg },
  thumb: {
    width: 64,
    height: 84,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.hairline,
    overflow: 'hidden',
  },
  thumbLine: { height: 3, borderRadius: 2, backgroundColor: '#D5DCE5' },
  docTitle: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.text },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  link: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.blue },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.text },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 50,
  },
  detailBorder: { borderBottomWidth: 1, borderBottomColor: Colors.hairline },
  detailLabel: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary },
  detailValue: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.text, flexShrink: 1, textAlign: 'right' },
  notes: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20, color: Colors.text },
  flag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  flagText: { fontFamily: Fonts.medium, fontSize: 11 },
  deleteButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.dangerText },
  working: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  trashCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FDE4E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteTitle: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text },
  deleteCopy: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20, color: Colors.textSecondary, textAlign: 'center' },
});
