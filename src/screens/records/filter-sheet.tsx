import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip, Panel, Radio, SecondaryButton, Sheet } from '@/components/ui';
import { Colors, Fonts, Spacing, Type } from '@/constants/theme';
import { plural } from '@/lib/format';
import {
  DATE_LABELS,
  SORT_LABELS,
  applyFilters,
  type DateRange,
  type RecordFilters,
  type SortKey,
} from '@/lib/records/filter';
import { ALL_RECORD_TYPES, RECORD_TYPES, type HealthRecord, type Provider } from '@/lib/records/model';

/**
 * Figma "Records / Filter & sort". Changes apply when "Show N records" is
 * pressed. Mount it only while open, so it starts from the current filters.
 */
export function FilterSheet({
  visible,
  onClose,
  filters,
  records,
  providers,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  filters: RecordFilters;
  records: HealthRecord[];
  providers: Provider[];
  onApply: (f: RecordFilters) => void;
}) {
  const [draft, setDraft] = useState(filters);
  const [allProviders, setAllProviders] = useState(false);

  const count = useMemo(() => applyFilters(records, draft).length, [records, draft]);
  const types = ALL_RECORD_TYPES.filter((t) => records.some((r) => r.record_type === t));
  const usedProviders = providers.filter((p) => records.some((r) => r.provider_id === p.id));
  const visibleProviders = allProviders ? usedProviders : usedProviders.slice(0, 3);

  function toggle<K extends 'types' | 'providers'>(key: K, value: RecordFilters[K][number]) {
    setDraft((d) => {
      const list = d[key] as string[];
      const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
      return { ...d, [key]: next };
    });
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Filter & sort"
      cancelLabel={null}
      footer={
        <SecondaryButton
          tone="navy"
          label={count ? `Show ${plural(count, 'record')}` : 'No records match'}
          onPress={() => onApply(draft)}
        />
      }>
      <Pressable
        onPress={() => setDraft((d) => ({ ...d, sort: 'newest', types: [], providers: [], folder: null, date: null }))}
        style={styles.reset}
        hitSlop={8}
        accessibilityRole="button">
        <Text style={styles.resetText}>RESET</Text>
      </Pressable>
      <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: Spacing.lg }}>
        <View style={styles.group}>
          <Text style={styles.label}>Sort by</Text>
          <Panel style={{ backgroundColor: '#F1F4F8', borderColor: '#F1F4F8' }}>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k, i, arr) => (
              <Pressable
                key={k}
                onPress={() => setDraft((d) => ({ ...d, sort: k }))}
                accessibilityRole="radio"
                accessibilityState={{ checked: draft.sort === k }}
                style={[styles.sortRow, i < arr.length - 1 && styles.sortBorder]}>
                <Text style={[styles.sortText, draft.sort === k && { fontFamily: Fonts.semiBold }]}>
                  {SORT_LABELS[k]}
                </Text>
                <Radio selected={draft.sort === k} />
              </Pressable>
            ))}
          </Panel>
        </View>

        {types.length ? (
          <View style={styles.group}>
            <Text style={styles.label}>Record type</Text>
            <View style={styles.chips}>
              {types.map((t) => (
                <Chip
                  key={t}
                  label={RECORD_TYPES[t].label}
                  selected={draft.types.includes(t)}
                  onPress={() => toggle('types', t)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {usedProviders.length ? (
          <View style={styles.group}>
            <Text style={styles.label}>Hospital or lab</Text>
            <View style={styles.chips}>
              {visibleProviders.map((p) => (
                <Chip
                  key={p.id}
                  label={p.name}
                  selected={draft.providers.includes(p.id)}
                  onPress={() => toggle('providers', p.id)}
                />
              ))}
              {!allProviders && usedProviders.length > 3 ? (
                <Chip label={`+${usedProviders.length - 3} more`} onPress={() => setAllProviders(true)} />
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={styles.group}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.chips}>
            {(Object.keys(DATE_LABELS) as DateRange[]).map((k) => (
              <Chip
                key={k}
                label={DATE_LABELS[k]}
                selected={draft.date === k}
                onPress={() => setDraft((d) => ({ ...d, date: d.date === k ? null : k }))}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  reset: { position: 'absolute', right: 24, top: 30 },
  resetText: { fontFamily: Fonts.medium, fontSize: 13, letterSpacing: 0.6, color: Colors.text },
  group: { gap: Spacing.sm },
  label: { ...Type.eyebrow, color: Colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    height: 48,
  },
  sortBorder: { borderBottomWidth: 1, borderBottomColor: '#E3E8EF' },
  sortText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.text },
});
