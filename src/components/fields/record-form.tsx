/**
 * The record details form, used on "Review record" while uploading and on
 * "Edit details" for a saved record.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DateField } from '@/components/fields/date-field';
import { FolderSheet, ProviderSheet, TypeSheet, providerIcon } from '@/components/fields/record-pickers';
import { GlassView } from '@/components/glass-view';
import { FolderLineIcon } from '@/components/line-icons';
import { Chip, FieldLabel, SelectField, TextField, Toggle } from '@/components/ui';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useFolders, useProviders } from '@/lib/records/hooks';
import { PRIMARY_RECORD_TYPES, RECORD_TYPES } from '@/lib/records/model';
import type { RecordDraft } from '@/lib/upload/store';

export function RecordForm({
  draft,
  onChange,
}: {
  draft: RecordDraft;
  onChange: (patch: Partial<RecordDraft>) => void;
}) {
  const { data: providers = [] } = useProviders();
  const { data: folders = [] } = useFolders();
  const [sheet, setSheet] = useState<null | 'provider' | 'folder' | 'type'>(null);

  const provider = providers.find((p) => p.id === draft.provider_id) ?? null;
  const folder = folders.find((f) => f.id === draft.folder_id) ?? null;
  const typeIsPrimary = PRIMARY_RECORD_TYPES.includes(draft.record_type);

  return (
    <GlassView variant="field" style={styles.form}>
      <View>
        <FieldLabel>Record name</FieldLabel>
        <TextField
          value={draft.title}
          onChangeText={(title) => onChange({ title })}
          placeholder="e.g. Blood Report – Nov 2025"
          returnKeyType="done"
        />
      </View>

      <View>
        <FieldLabel>Record type</FieldLabel>
        <View style={styles.chips}>
          {PRIMARY_RECORD_TYPES.map((t) => (
            <Chip
              key={t}
              tone="blue"
              label={RECORD_TYPES[t].label}
              selected={draft.record_type === t}
              onPress={() => onChange({ record_type: t })}
            />
          ))}
          <Chip
            tone="blue"
            label={typeIsPrimary ? 'More…' : RECORD_TYPES[draft.record_type].label}
            selected={!typeIsPrimary}
            onPress={() => setSheet('type')}
          />
        </View>
      </View>

      <View>
        <FieldLabel>Hospital or lab</FieldLabel>
        <SelectField
          label="Hospital or lab"
          value={provider?.name}
          placeholder="Choose or add (optional)"
          icon={providerIcon(provider?.kind, provider ? Colors.blue : Colors.placeholder)}
          onPress={() => setSheet('provider')}
        />
      </View>

      <View style={styles.twoCol}>
        <View style={{ flex: 1 }}>
          <FieldLabel>Date of record</FieldLabel>
          <DateField
            label="Date of record"
            value={draft.record_date}
            onChange={(record_date) => onChange({ record_date })}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel>Doctor</FieldLabel>
          <TextField
            value={draft.doctor_name}
            onChangeText={(doctor_name) => onChange({ doctor_name })}
            placeholder="Optional"
            autoCapitalize="words"
          />
        </View>
      </View>

      <View>
        <FieldLabel>Treatment folder</FieldLabel>
        <SelectField
          label="Treatment folder"
          value={folder?.name}
          placeholder="Choose a folder (optional)"
          icon={folder ? <FolderLineIcon size={20} color={Colors.blue} /> : undefined}
          onPress={() => setSheet('folder')}
        />
      </View>

      <View>
        <FieldLabel>Notes</FieldLabel>
        <TextField
          value={draft.notes}
          onChangeText={(notes) => onChange({ notes })}
          placeholder="Add a note for yourself"
          multiline
        />
      </View>

      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.toggleTitle}>Mark as important</Text>
          <Text style={styles.toggleCopy}>Pin to the top of Records</Text>
        </View>
        <Toggle
          label="Mark as important"
          value={draft.is_important}
          onValueChange={(is_important) => onChange({ is_important })}
        />
      </View>

      <ProviderSheet
        visible={sheet === 'provider'}
        onClose={() => setSheet(null)}
        selectedId={draft.provider_id}
        onSelect={(p) => onChange({ provider_id: p?.id ?? null })}
      />
      <FolderSheet
        visible={sheet === 'folder'}
        onClose={() => setSheet(null)}
        selectedId={draft.folder_id}
        onSelect={(f) => onChange({ folder_id: f?.id ?? null })}
      />
      <TypeSheet
        visible={sheet === 'type'}
        onClose={() => setSheet(null)}
        value={draft.record_type}
        onSelect={(record_type) => onChange({ record_type })}
      />
    </GlassView>
  );
}

const styles = StyleSheet.create({
  form: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  twoCol: { flexDirection: 'row', gap: Spacing.md },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  toggleTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.text },
  toggleCopy: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
});
