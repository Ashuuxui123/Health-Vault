import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecordForm } from '@/components/fields/record-form';
import { showToast } from '@/components/toast';
import { PrimaryButton, ScreenHeader, SkyBackground } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useRecord, useUpdateRecord } from '@/lib/records/hooks';
import type { HealthRecord } from '@/lib/records/model';
import type { RecordDraft } from '@/lib/upload/store';

/** "Edit details" for a saved record: the same form as Review record. */
export function EditRecordScreen({ id }: { id: string }) {
  const { data: record } = useRecord(id);
  return <EditForm key={record?.id ?? 'loading'} id={id} record={record ?? null} />;
}

function toDraft(record: HealthRecord): RecordDraft {
  return {
    title: record.title,
    record_type: record.record_type,
    record_date: record.record_date,
    provider_id: record.provider_id,
    folder_id: record.folder_id,
    doctor_name: record.doctor_name ?? '',
    notes: record.notes ?? '',
    is_important: record.is_important,
  };
}

function EditForm({ id, record }: { id: string; record: HealthRecord | null }) {
  const insets = useSafeAreaInsets();
  const update = useUpdateRecord();
  const [draft, setDraft] = useState<RecordDraft | null>(record ? toDraft(record) : null);

  async function save() {
    if (!draft) return;
    if (!draft.title.trim()) {
      Alert.alert('Add a name', 'Give this record a name so you can find it later.');
      return;
    }
    try {
      await update.mutateAsync({
        id,
        patch: {
          title: draft.title.trim(),
          record_type: draft.record_type,
          record_date: draft.record_date,
          provider_id: draft.provider_id,
          folder_id: draft.folder_id,
          doctor_name: draft.doctor_name.trim() || null,
          notes: draft.notes.trim() || null,
          is_important: draft.is_important,
        },
      });
      showToast('Details saved');
      router.back();
    } catch (e) {
      Alert.alert('Couldn’t save', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      <View style={{ paddingTop: insets.top }}>
        <ScreenHeader title="Edit details" />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]}
          keyboardShouldPersistTaps="handled">
          {draft ? (
            <RecordForm draft={draft} onChange={(patch) => setDraft((d) => (d ? { ...d, ...patch } : d))} />
          ) : (
            <ActivityIndicator color={Colors.white} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        <PrimaryButton label="Save changes" onPress={save} busy={update.isPending} disabled={!draft} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.screen, paddingTop: Spacing.sm },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Spacing.screen },
});
