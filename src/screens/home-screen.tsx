import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView } from '@/components/glass-view';
import {
  ActionTile,
  FolderCard,
  ProviderCard,
  RecordCard,
  SectionTitle,
  StatCard,
} from '@/components/home-cards';
import {
  BellIcon,
  BookmarkIcon,
  CloudUploadIcon,
  DocumentIcon,
  GridIcon,
  HospitalIcon,
  ScanIcon,
  SearchIcon,
} from '@/components/icons';
import { TAB_BAR_CLEARANCE } from '@/components/tab-bar';
import { Colors, Layout, Radius, SkyGradient, Spacing, Type } from '@/constants/theme';
import { HomeImages } from '@/data/home';
import { useHomeData } from '@/lib/records/home-data';

const statIcons = {
  records: <DocumentIcon />,
  hospitals: <HospitalIcon />,
} as const;

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const data = useHomeData();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: TAB_BAR_CLEARANCE + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={SkyGradient.colors}
          locations={SkyGradient.locations}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.content, { paddingTop: insets.top }]}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <IconButton label="Records" onPress={() => router.navigate('/records')}>
              <GridIcon />
            </IconButton>
            <View style={styles.topActions}>
              <IconButton label="Pinned records" onPress={() => router.navigate('/records')}>
                <BookmarkIcon />
              </IconButton>
              <IconButton label="Notifications">
                <BellIcon />
              </IconButton>
            </View>
          </View>

          {/* Greeting */}
          <View style={{ gap: Spacing.xs }}>
            <Text style={[Type.eyebrow, { color: Colors.textOnDarkMuted }]}>{data.dateLabel}</Text>
            <Text style={Type.greeting}>
              {data.greeting}, {data.firstName}
            </Text>
          </View>

          {/* Vault status */}
          <View style={{ gap: Spacing.xs }}>
            <View style={styles.scoreRow}>
              <View style={{ flex: 1, gap: Spacing.xs }}>
                <Text style={[Type.eyebrow, { color: Colors.textOnDarkMuted }]}>
                  Health Vault Status
                </Text>
                <Text style={Type.hero}>Just Ask.</Text>
              </View>
              <View style={styles.mascotBox}>
                <Image
                  source={HomeImages.mascot}
                  style={styles.mascot}
                  contentFit="cover"
                  accessibilityLabel="Health Vault assistant"
                />
              </View>
            </View>
            <Text style={styles.statusCopy}>Find any medical record with a simple conversation</Text>
          </View>

          {/* Search */}
          <Pressable
            onPress={() => router.navigate({ pathname: '/records', params: { focus: 'search' } })}
            accessibilityRole="search">
            <GlassView variant="field" style={styles.search}>
              <SearchIcon />
              <Text style={styles.searchText}>SEARCH RECORDS</Text>
            </GlassView>
          </Pressable>

          {/* Stats */}
          <View style={styles.row}>
            {data.stats.map((s) => (
              <StatCard
                key={s.key}
                label={s.label}
                icon={statIcons[s.key as keyof typeof statIcons]}
                value={s.value}
                caption={s.caption}
                trend={s.trend}
              />
            ))}
          </View>

          {/* Recent records */}
          <View style={styles.section}>
            <SectionTitle
              title="Recent Records"
              action={data.totalRecords ? 'See all' : undefined}
              onAction={() => router.navigate('/records')}
            />
            {data.recent.length ? (
              <View style={[styles.row, { alignItems: 'flex-start' }]}>
                {data.recent.map((r) => (
                  <RecordCard
                    key={r.id}
                    {...r}
                    onPress={() => router.push({ pathname: '/record/[id]', params: { id: r.id } })}
                  />
                ))}
                {data.recent.length === 1 ? <View style={{ flex: 1 }} /> : null}
              </View>
            ) : (
              <EmptyCard
                text={data.loading ? 'Loading your records…' : 'No records yet. Upload a report, scan or prescription to start your vault.'}
                action={data.loading ? undefined : 'Upload'}
              />
            )}
          </View>

          {/* Providers */}
          <View style={styles.section}>
            <SectionTitle
              title="Healthcare Providers"
              subtitle={`${data.providers.total} connected`}
              action={data.providers.total ? 'View all' : undefined}
              onAction={() => router.navigate({ pathname: '/records', params: { tab: 'providers' } })}
            />
            {data.providers.items.length ? (
              <View style={[styles.row, styles.rowTight, { alignItems: 'stretch' }]}>
                {data.providers.items.map((p) => (
                  <ProviderCard
                    key={p.id}
                    {...p}
                    onPress={() => router.navigate({ pathname: '/records', params: { provider: p.id } })}
                  />
                ))}
                {Array.from({ length: 3 - data.providers.items.length }, (_, i) => (
                  <View key={i} style={{ flex: 1 }} />
                ))}
              </View>
            ) : (
              <EmptyCard text="Hospitals and labs you pick while uploading show up here." />
            )}
          </View>

          {/* Treatment folders */}
          <View style={styles.section}>
            <SectionTitle
              title="Treatment folders"
              action={data.folders.length ? 'View all' : undefined}
              onAction={() => router.navigate({ pathname: '/records', params: { tab: 'treatments' } })}
            />
            {data.folders.length ? (
              <View style={{ gap: Spacing.md }}>
                {[0, 2]
                  .filter((start) => start < data.folders.length)
                  .map((start) => (
                    <View key={start} style={[styles.row, styles.rowTight]}>
                      {data.folders.slice(start, start + 2).map((f) => (
                        <FolderCard
                          key={f.id}
                          {...f}
                          onPress={() => router.navigate({ pathname: '/records', params: { folder: f.id } })}
                        />
                      ))}
                      {data.folders.slice(start, start + 2).length === 1 ? <View style={{ flex: 1 }} /> : null}
                    </View>
                  ))}
              </View>
            ) : (
              <EmptyCard text="Group records by treatment, like Cardiology. Create folders while uploading or in Records." />
            )}
          </View>

          {/* Quick actions */}
          <View style={styles.section}>
            <SectionTitle title="Quick actions" />
            <View style={[styles.row, styles.rowTight]}>
              <ActionTile
                icon={<ScanIcon />}
                label={'Scan\nDocument'}
                onPress={() => router.push('/upload/scan')}
              />
              <ActionTile
                icon={<CloudUploadIcon />}
                label={'Upload\nPDF'}
                onPress={() => router.navigate('/upload')}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function EmptyCard({ text, action }: { text: string; action?: string }) {
  return (
    <Pressable
      onPress={action ? () => router.navigate('/upload') : undefined}
      disabled={!action}
      style={styles.emptyCard}
      accessibilityRole={action ? 'button' : undefined}>
      <Text style={[Type.meta, { flex: 1 }]}>{text}</Text>
      {action ? <Text style={Type.link}>{action.toUpperCase()}</Text> : null}
    </Pressable>
  );
}

function IconButton({
  label,
  badge = 0,
  onPress,
  children,
}: {
  label: string;
  badge?: number;
  onPress?: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <GlassView variant="button" style={styles.iconButton}>
        {children}
      </GlassView>
      {badge > 0 && (
        <View style={styles.badge}>
          <Text style={Type.badge}>{badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.section,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  topActions: { flexDirection: 'row', gap: Spacing.sm },
  iconButton: {
    width: Layout.iconButton,
    height: Layout.iconButton,
    borderRadius: Layout.iconButton / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    left: 25,
    top: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  mascotBox: { width: 157, height: 107 },
  mascot: { position: 'absolute', left: 0, top: -15, width: 172, height: 172 },
  statusCopy: { ...Type.meta, color: Colors.textOnDarkSoft, width: 202 },
  search: {
    height: 48,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  searchText: { ...Type.link, color: Colors.slateSearch },
  row: { flexDirection: 'row', gap: Spacing.cardGap, alignItems: 'center' },
  rowTight: { gap: Spacing.cardGapTight },
  section: { gap: Spacing.sectionTitle },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#B8C6D8',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});
