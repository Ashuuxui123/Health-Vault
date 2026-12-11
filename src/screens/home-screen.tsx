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
import { HomeImages, homeData } from '@/data/home';

const statIcons = {
  records: <DocumentIcon />,
  hospitals: <HospitalIcon />,
} as const;

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const data = homeData;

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
            <IconButton label="Menu">
              <GridIcon />
            </IconButton>
            <View style={styles.topActions}>
              <IconButton label="Saved">
                <BookmarkIcon />
              </IconButton>
              <IconButton label="Notifications" badge={data.unreadNotifications}>
                <BellIcon />
              </IconButton>
            </View>
          </View>

          {/* Greeting */}
          <View style={{ gap: Spacing.xs }}>
            <Text style={[Type.eyebrow, { color: Colors.textOnDarkMuted }]}>{data.dateLabel}</Text>
            <Text style={Type.greeting}>Good morning, {data.user.firstName}</Text>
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
          <Pressable onPress={() => router.navigate('/records')} accessibilityRole="search">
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
            <SectionTitle title="Recent Records" />
            <View style={[styles.row, { alignItems: 'flex-start' }]}>
              {data.recentRecords.map((r) => (
                <RecordCard key={r.id} {...r} />
              ))}
            </View>
          </View>

          {/* Providers */}
          <View style={styles.section}>
            <SectionTitle
              title="Healthcare Providers"
              subtitle={`${data.providers.connectedFolders} connected folders`}
              action="View all"
              onAction={() => router.navigate('/records')}
            />
            <View style={[styles.row, styles.rowTight, { alignItems: 'stretch' }]}>
              {data.providers.items.map((p) => (
                <ProviderCard key={p.id} {...p} />
              ))}
            </View>
          </View>

          {/* Treatment folders */}
          <View style={styles.section}>
            <SectionTitle title="Treatment folders" />
            <View style={{ gap: Spacing.md }}>
              {[0, 2].map((start) => (
                <View key={start} style={[styles.row, styles.rowTight]}>
                  {data.treatmentFolders.slice(start, start + 2).map((f) => (
                    <FolderCard key={f.id} {...f} />
                  ))}
                </View>
              ))}
            </View>
          </View>

          {/* Quick actions */}
          <View style={styles.section}>
            <SectionTitle title="Quick actions" />
            <View style={[styles.row, styles.rowTight]}>
              <ActionTile icon={<ScanIcon />} label={'Scan\nDocument'} />
              <ActionTile icon={<CloudUploadIcon />} label={'Upload\nPDF'} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function IconButton({
  label,
  badge = 0,
  children,
}: {
  label: string;
  badge?: number;
  children: ReactNode;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}>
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
});
