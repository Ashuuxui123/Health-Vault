/**
 * Sheets for choosing a hospital or lab, a treatment folder and a record
 * type, each with a way to add a new one on the spot.
 */
import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BuildingIcon, FlaskIcon, FolderLineIcon, PlusIcon } from '@/components/line-icons';
import { Chip, ListRow, Panel, PrimaryButton, Radio, Sheet, TextField } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { plural } from '@/lib/format';
import { useCreateFolder, useCreateProvider, useFolders, useProviders, useRecords } from '@/lib/records/hooks';
import {
  ALL_RECORD_TYPES,
  RECORD_TYPES,
  type Folder,
  type Provider,
  type ProviderKind,
  type RecordType,
} from '@/lib/records/model';

const KINDS: { kind: ProviderKind; label: string }[] = [
  { kind: 'hospital', label: 'Hospital' },
  { kind: 'lab', label: 'Lab' },
  { kind: 'clinic', label: 'Clinic' },
];

export function providerIcon(kind: ProviderKind | undefined, color: string = Colors.blue) {
  return kind === 'lab' ? <FlaskIcon size={20} color={color} /> : <BuildingIcon size={20} color={color} />;
}

export function ProviderSheet({
  visible,
  onClose,
  selectedId,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  selectedId: string | null;
  onSelect: (p: Provider | null) => void;
}) {
  const { data: providers = [] } = useProviders();
  const create = useCreateProvider();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ProviderKind>('hospital');

  async function add() {
    if (!name.trim()) return;
    try {
      const p = await create.mutateAsync({ name, kind });
      setName('');
      onSelect(p);
      onClose();
    } catch (e) {
      Alert.alert('Couldn’t add it', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} title="Hospital or lab">
      <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: Spacing.lg }} keyboardShouldPersistTaps="handled">
        {providers.length > 0 ? (
          <Panel>
            {providers.map((p, i) => (
              <ListRow
                key={p.id}
                icon={providerIcon(p.kind)}
                title={p.name}
                subtitle={KINDS.find((k) => k.kind === p.kind)?.label ?? 'Other'}
                right={<Radio selected={p.id === selectedId} />}
                onPress={() => {
                  onSelect(p.id === selectedId ? null : p);
                  onClose();
                }}
                last={i === providers.length - 1}
              />
            ))}
          </Panel>
        ) : (
          <Text style={styles.empty}>Add the hospitals, labs and clinics you visit.</Text>
        )}
        <View style={{ gap: Spacing.sm }}>
          <Text style={styles.label}>Add new</Text>
          <TextField
            value={name}
            onChangeText={setName}
            placeholder="e.g. Apollo Diagnostics"
            returnKeyType="done"
            onSubmitEditing={add}
          />
          <View style={styles.chips}>
            {KINDS.map((k) => (
              <Chip key={k.kind} label={k.label} selected={kind === k.kind} onPress={() => setKind(k.kind)} />
            ))}
          </View>
          <PrimaryButton label="Add and choose" small onPress={add} busy={create.isPending} disabled={!name.trim()} />
        </View>
      </ScrollView>
    </Sheet>
  );
}

const FOLDER_COLORS = ['#E5484D', '#E5484D', '#22A55B', '#7C5CE0', Colors.blue, '#F59E0B'];

export function FolderSheet({
  visible,
  onClose,
  selectedId,
  onSelect,
  title = 'Treatment folder',
  intro,
}: {
  visible: boolean;
  onClose: () => void;
  selectedId: string | null;
  onSelect: (f: Folder | null) => void;
  title?: string;
  intro?: string;
}) {
  const { data: folders = [] } = useFolders();
  const { data: records = [] } = useRecords();
  const create = useCreateFolder();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  async function add() {
    if (!name.trim()) return;
    try {
      const f = await create.mutateAsync({ name });
      setName('');
      setAdding(false);
      onSelect(f);
      onClose();
    } catch (e) {
      Alert.alert('Couldn’t add the folder', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {intro ? <Text style={styles.intro}>{intro}</Text> : null}
      <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: Spacing.lg }} keyboardShouldPersistTaps="handled">
        <Panel>
          {folders.map((f, i) => {
            const count = records.filter((r) => r.folder_id === f.id).length;
            return (
              <ListRow
                key={f.id}
                icon={<FolderLineIcon size={20} color={FOLDER_COLORS[i % FOLDER_COLORS.length]} />}
                title={f.name}
                subtitle={`${f.id === selectedId ? 'Current folder' : f.status === 'active' ? 'Active' : 'Completed'} · ${plural(count, 'record')}`}
                right={<Radio selected={f.id === selectedId} />}
                onPress={() => {
                  onSelect(f.id === selectedId ? null : f);
                  onClose();
                }}
              />
            );
          })}
          {adding ? (
            <View style={{ padding: Spacing.lg, gap: Spacing.sm }}>
              <TextField
                value={name}
                onChangeText={setName}
                placeholder="e.g. Cardiology"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={add}
              />
              <PrimaryButton label="Create folder" small onPress={add} busy={create.isPending} disabled={!name.trim()} />
            </View>
          ) : (
            <ListRow
              icon={<PlusIcon size={20} color={Colors.blue} />}
              title="New folder"
              onPress={() => setAdding(true)}
              last
            />
          )}
        </Panel>
      </ScrollView>
    </Sheet>
  );
}

export function TypeSheet({
  visible,
  onClose,
  value,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  value: RecordType;
  onSelect: (t: RecordType) => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title="Record type">
      <ScrollView style={{ flexGrow: 0 }}>
        <View style={styles.typeGrid}>
          {ALL_RECORD_TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => {
                onSelect(t);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: t === value }}
              style={[styles.typeTile, t === value && styles.typeTileOn]}>
              <Image source={RECORD_TYPES[t].image} style={{ width: 32, height: 32 }} contentFit="contain" />
              <Text style={styles.typeLabel} numberOfLines={2}>
                {RECORD_TYPES[t].label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  empty: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary },
  intro: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18, color: Colors.textSecondary, marginTop: -Spacing.sm },
  label: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeTile: {
    width: '31.5%',
    minHeight: 88,
    borderRadius: 16,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: Spacing.sm,
  },
  typeTileOn: { borderColor: Colors.blue },
  typeLabel: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.text, textAlign: 'center' },
});
