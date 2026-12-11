import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecordForm } from '@/components/fields/record-form';
import { GlassView } from '@/components/glass-view';
import { FileTextIcon, PlusIcon, SparkleIcon } from '@/components/line-icons';
import { ListRow, Panel, PrimaryButton, ScreenHeader, Sheet, SkyBackground } from '@/components/ui';
import { Colors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useFolders, useProviders } from '@/lib/records/hooks';
import { detailsReader } from '@/lib/upload/autofill';
import { pickDocuments, pickFromGallery, takePhoto } from '@/lib/upload/pickers';
import { startSave } from '@/lib/upload/save';
import { blankDraft, upload, useUpload, type RecordDraft } from '@/lib/upload/store';

/** Figma "Upload / 5 · Review & tag": the person fills in the details by hand. */
export function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const files = useUpload((s) => s.files);
  const draft = useUpload((s) => s.draft);
  const suggested = useUpload((s) => s.suggested);
  const { data: providers, isFetched: providersLoaded } = useProviders();
  const { data: folders = [] } = useFolders();

  const [sheet, setSheet] = useState<null | 'page'>(null);

  // Fill in what we can, once, when the screen opens.
  useEffect(() => {
    if (draft || !providersLoaded) return;
    let cancelled = false;
    detailsReader
      .read(files, { providers: providers ?? [] })
      .catch(() => ({}))
      .then((s) => {
        if (cancelled) return;
        const base = blankDraft();
        upload.setDraft({ ...base, ...s }, Object.keys(s) as (keyof RecordDraft)[]);
      });
    return () => {
      cancelled = true;
    };
  }, [draft, files, providers, providersLoaded]);

  useEffect(() => {
    if (files.length === 0 && router.canGoBack()) router.back();
  }, [files.length]);

  const provider = useMemo(
    () => providers?.find((p) => p.id === draft?.provider_id) ?? null,
    [providers, draft?.provider_id],
  );
  const folder = folders.find((f) => f.id === draft?.folder_id) ?? null;

  function cancel() {
    upload.clearSelection();
    router.dismissTo('/upload');
  }

  function save() {
    if (!draft) return;
    if (!draft.title.trim()) {
      Alert.alert('Add a name', 'Give this record a name so you can find it later.');
      return;
    }
    startSave(draft, files, { provider: provider?.name ?? null, folder: folder?.name ?? null }, qc);
    router.dismissTo('/upload');
  }

  async function addPage(pick: () => Promise<Parameters<typeof upload.addFiles>[0]>) {
    setSheet(null);
    try {
      const { rejected } = upload.addFiles(await pick());
      if (rejected.length) {
        Alert.alert('Not added', rejected.map((f) => `${f.name}: ${f.problem?.message}`).join('\n'));
        upload.clearRejected();
      }
      upload.dropProblemFiles();
    } catch (e) {
      Alert.alert('Couldn’t add the page', e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      <View style={{ paddingTop: insets.top }}>
        <ScreenHeader
          title="Review record"
          right={
            <Pressable onPress={cancel} hitSlop={8} accessibilityRole="button">
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          }
        />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pages}>
            {files.map((f, i) => (
              <Pressable
                key={f.id}
                onLongPress={() =>
                  Alert.alert(`Page ${i + 1}`, f.name, [
                    { text: 'Move earlier', onPress: () => upload.moveFile(f.id, -1) },
                    { text: 'Move later', onPress: () => upload.moveFile(f.id, 1) },
                    { text: 'Remove page', style: 'destructive', onPress: () => upload.removeFile(f.id) },
                    { text: 'Cancel', style: 'cancel' },
                  ])
                }
                accessibilityLabel={`Page ${i + 1}, ${f.name}. Long press for options`}
                style={[styles.page, Shadows.cardSmall]}>
                {f.mime.startsWith('image/') ? (
                  <Image source={{ uri: f.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : (
                  <View style={styles.pageLines}>
                    <FileTextIcon size={22} color={Colors.blue} />
                    {[0.8, 1, 0.9, 0.6].map((w, j) => (
                      <View key={j} style={[styles.line, { width: `${w * 100}%` }]} />
                    ))}
                  </View>
                )}
                <View style={styles.pageBadge}>
                  <Text style={styles.pageBadgeText}>{i + 1}</Text>
                </View>
              </Pressable>
            ))}
            <Pressable onPress={() => setSheet('page')} style={styles.addPage} accessibilityRole="button">
              <PlusIcon size={22} color={Colors.blue} strokeWidth={2} />
              <Text style={styles.addPageText}>Add page</Text>
            </Pressable>
          </ScrollView>

          {suggested.length > 0 ? (
            <GlassView variant="field" style={styles.banner}>
              <SparkleIcon size={18} color={Colors.blue} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>Some details were filled in from the file name</Text>
                <Text style={styles.bannerCopy}>Please check them before saving</Text>
              </View>
            </GlassView>
          ) : null}

          {!draft ? (
            <ActivityIndicator color={Colors.white} style={{ marginTop: Spacing.xl }} />
          ) : (
            <RecordForm draft={draft} onChange={(patch) => upload.updateDraft(patch)} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        <PrimaryButton label="Save to Vault" onPress={save} disabled={!draft || files.length === 0} />
      </View>

      <Sheet visible={sheet === 'page'} onClose={() => setSheet(null)} title="Add a page">
        <Panel>
          <ListRow title="Scan with camera" onPress={() => { setSheet(null); router.push('/upload/scan'); }} />
          <ListRow title="Take photo" onPress={() => addPage(takePhoto)} />
          <ListRow title="From gallery" onPress={() => addPage(pickFromGallery)} />
          <ListRow title="Choose file" onPress={() => addPage(pickDocuments)} last />
        </Panel>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  cancel: { fontFamily: Fonts.medium, fontSize: 16, color: Colors.white },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.lg, paddingTop: Spacing.sm },
  pages: { gap: 10, paddingRight: Spacing.screen },
  page: {
    width: 80,
    height: 104,
    borderRadius: 12,
    backgroundColor: Colors.white,
    overflow: 'hidden',
  },
  pageLines: { padding: 10, gap: 6 },
  line: { height: 4, borderRadius: 2, backgroundColor: '#DCE2EA' },
  pageBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBadgeText: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.white },
  addPage: {
    width: 80,
    height: 104,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(31,111,235,0.5)',
    backgroundColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addPageText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.blue },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 16,
  },
  bannerTitle: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.text },
  bannerCopy: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Spacing.screen },
});
