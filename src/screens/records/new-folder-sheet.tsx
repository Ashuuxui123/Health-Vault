import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Chip, FieldLabel, PrimaryButton, Sheet, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useCreateFolder } from '@/lib/records/hooks';
import type { FolderStatus } from '@/lib/records/model';

/** "New treatment folder" on the Treatments tab. */
export function NewFolderSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const create = useCreateFolder();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<FolderStatus>('active');

  async function save() {
    try {
      await create.mutateAsync({ name, description: description.trim() || null, status });
      setName('');
      setDescription('');
      setStatus('active');
      onClose();
    } catch (e) {
      Alert.alert('Couldn’t create the folder', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} title="New treatment folder">
      <View>
        <FieldLabel>Name</FieldLabel>
        <TextField value={name} onChangeText={setName} placeholder="e.g. Cardiology" autoFocus />
      </View>
      <View>
        <FieldLabel>Short note</FieldLabel>
        <TextField
          value={description}
          onChangeText={setDescription}
          placeholder="e.g. Ongoing since Mar 2025 (optional)"
        />
      </View>
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <Chip label="Active" selected={status === 'active'} onPress={() => setStatus('active')} />
        <Chip label="Completed" selected={status === 'completed'} onPress={() => setStatus('completed')} />
      </View>
      <PrimaryButton label="Create folder" onPress={save} busy={create.isPending} disabled={!name.trim()} />
    </Sheet>
  );
}
