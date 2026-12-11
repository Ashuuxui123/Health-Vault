import { Image, type ImageProps } from 'expo-image';
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { ChevronRightIcon } from '@/components/icons';
import { TrendBars } from '@/components/trend-bars';
import type { RecordTypeTile } from '@/data/home';
import { Card, Colors, Radius, Shadows, Spacing, Type } from '@/constants/theme';

type ImageSourcePropType = ImageProps['source'];

/** Renders `children(width)` once the container has been measured. */
function Measured({ height, children }: { height: number; children: (w: number) => ReactNode }) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));
  return (
    <View style={{ alignSelf: 'stretch', height }} onLayout={onLayout}>
      {width > 0 && children(width)}
    </View>
  );
}

export function SectionTitle({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionTitle}>
      <View style={{ gap: Spacing.xxs }}>
        <Text style={Type.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={Type.meta}>{subtitle}</Text> : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={Type.link}>{action.toUpperCase()}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function StatCard({
  label,
  icon,
  value,
  caption,
  trend,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  caption: string;
  trend: readonly number[];
}) {
  return (
    <View style={[styles.card, styles.statCard, Shadows.card]}>
      <View style={styles.rowBetween}>
        <Text style={[Type.eyebrow, { color: Colors.slate }]}>{label}</Text>
        {icon}
      </View>
      <Measured height={32}>
        {(w) => (
          <TrendBars
            values={trend}
            width={w}
            height={32}
            highlight={6}
            solidLight={2}
            lightColor={Colors.chartLight}
            strongColor={Colors.navyChart}
            barWidth={2}
          />
        )}
      </Measured>
      <View style={{ gap: Spacing.xs }}>
        <Text style={Type.statValue}>{value}</Text>
        <Text style={Type.meta}>{caption}</Text>
      </View>
    </View>
  );
}

/** Rounded tile behind a glossy record-type illustration. */
export function TypeTile({
  image,
  tile,
  width = 40,
  height = 40,
}: {
  image: ImageSourcePropType;
  tile?: RecordTypeTile;
  width?: number;
  height?: number;
}) {
  if (!tile) {
    return <Image source={image} style={{ width: 40, height: 40 }} contentFit="contain" />;
  }
  // Blood tile: 56px art centred on (and spilling past) a pink tile, as in Figma.
  // Scan tile: 30px art on a light blue tile.
  const art = tile === 'blood' ? 56 : 30;
  return (
    <View
      style={[
        styles.typeTile,
        { width, height, backgroundColor: tile === 'blood' ? Colors.tileBlood : Colors.tileScan },
      ]}>
      <Image source={image} style={{ width: art, height: art }} contentFit="cover" />
    </View>
  );
}

export function RecordCard({
  title,
  source,
  date,
  image,
  tile,
  onPress,
}: {
  title: string;
  source: string;
  date: string;
  image: ImageSourcePropType;
  tile?: RecordTypeTile;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, styles.recordCard, Shadows.cardSmall]}
      accessibilityRole="button">
      <TypeTile image={image} tile={tile} height={44} />
      <View style={{ flex: 1, gap: Spacing.xxs }}>
        <Text style={Type.cardTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ gap: Spacing.xxs }}>
          <Text style={Type.metaSmall} numberOfLines={1}>
            {source}
          </Text>
          <Text style={Type.metaSmall}>{date}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function ProviderCard({
  name,
  count,
  image,
  trend,
  onPress,
}: {
  name: string;
  count: string;
  image: ImageSourcePropType;
  trend: readonly number[];
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, styles.providerCard, Shadows.cardSmall]}
      accessibilityRole="button">
      <Image source={image} style={{ width: 40, height: 40 }} contentFit="contain" />
      <View style={{ gap: Spacing.xxs, alignSelf: 'stretch' }}>
        <Text style={Type.cardTitle}>{name}</Text>
        <Text style={Type.metaSmall}>{count}</Text>
      </View>
      <Measured height={20}>
        {(w) => (
          <TrendBars
            values={trend}
            width={Math.min(w, 88)}
            height={20}
            highlight={2}
            solidLight={4}
            lightColor={Colors.chartLightAlt}
            strongColor={Colors.navyChartAlt}
            minOpacity={0.3}
            maxOpacity={0.7}
          />
        )}
      </Measured>
    </Pressable>
  );
}

export function FolderCard({
  name,
  count,
  image,
  tile,
  onPress,
}: {
  name: string;
  count: string;
  image: ImageSourcePropType;
  tile?: RecordTypeTile;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, styles.folderCard, Shadows.cardSmall]}
      accessibilityRole="button">
      <TypeTile image={image} tile={tile} />
      <View style={{ flex: 1, gap: Spacing.xxs }}>
        <Text style={Type.cardTitle} numberOfLines={2}>
          {name}
        </Text>
        <Text style={Type.metaSmall}>{count}</Text>
      </View>
      <ChevronRightIcon />
    </Pressable>
  );
}

export function ActionTile({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, styles.actionTile, Shadows.cardSmall]}
      accessibilityRole="button">
      {icon}
      <Text style={[Type.label, { textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    ...Card,
    flex: 1,
    minWidth: 0,
  },
  statCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    borderRadius: Radius.lg,
  },
  recordCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  typeTile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
  },
  providerCard: {
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  folderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  actionTile: {
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
  },
});
