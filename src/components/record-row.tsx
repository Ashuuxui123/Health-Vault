import { Image, type ImageProps } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChevronRightLineIcon } from '@/components/line-icons';
import { Colors, Fonts, Radius, Shadows, Spacing } from '@/constants/theme';
import { formatDate } from '@/lib/format';
import { RECORD_TYPES, type HealthRecord } from '@/lib/records/model';

/** A record in a list (Figma Records / All). */
export function RecordRow({ record, onPress }: { record: HealthRecord; onPress: () => void }) {
  const type = RECORD_TYPES[record.record_type];
  const meta = [record.provider?.name, formatDate(record.record_date ?? record.created_at)]
    .filter(Boolean)
    .join(' · ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${record.title}, ${meta}`}
      style={({ pressed }) => [styles.row, Shadows.cardSmall, pressed && { opacity: 0.85 }]}>
      <ArtTile image={type.image} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.title} numberOfLines={1}>
          {record.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
        <Tag label={type.label} />
      </View>
      <ChevronRightLineIcon size={18} color={Colors.textSecondary} />
    </Pressable>
  );
}

export function ArtTile({ image, size = 48 }: { image: ImageProps['source']; size?: number }) {
  return (
    <View style={[styles.art, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Image source={image} style={{ width: size * 0.68, height: size * 0.68 }} contentFit="contain" />
    </View>
  );
}

export function Tag({ label, tint }: { label: string; tint?: { bg: string; fg: string } }) {
  return (
    <View style={[styles.tag, tint && { backgroundColor: tint.bg }]}>
      <Text style={[styles.tagText, tint && { color: tint.fg }]}>{label}</Text>
    </View>
  );
}

/** Count bubble on provider and folder rows. */
export function CountBadge({ n }: { n: number }) {
  return (
    <View style={styles.count}>
      <Text style={styles.countText}>{n}</Text>
    </View>
  );
}

/** A row with an icon, title, subtitle, count and chevron (providers, folders). */
export function GroupRow({
  icon,
  title,
  subtitle,
  count,
  onPress,
  onLongPress,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  count: number;
  onPress: () => void;
  onLongPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      style={({ pressed }) => [styles.row, styles.groupRow, Shadows.cardSmall, pressed && { opacity: 0.85 }]}>
      <View style={styles.groupIcon}>{icon}</View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <CountBadge n={count} />
      <ChevronRightLineIcon size={18} color={Colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    paddingRight: Spacing.lg,
    borderRadius: Radius.lg - 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  groupRow: { paddingVertical: Spacing.lg },
  groupIcon: { width: 44, alignItems: 'center', justifyContent: 'center' },
  art: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.text },
  meta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#EEF1F5',
    marginTop: 2,
  },
  tagText: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.textSecondary },
  count: {
    minWidth: 32,
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#E6EEF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.navy },
});
