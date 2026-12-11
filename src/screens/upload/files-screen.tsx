import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView } from '@/components/glass-view';
import { ArrowRightIcon, CloseIcon, FileIcon, PlusIcon, StatusDot } from '@/components/line-icons';
import { PrimaryButton, ScreenHeader, Sheet, ListRow, Panel, SkyBackground } from '@/components/ui';
import { Colors, Fonts, Radius, Shadows, Spacing } from '@/constants/theme';
import { fileKind, formatBytes, plural } from '@/lib/format';
import { compressImage, pickDocuments, pickFromGallery, takePhoto } from '@/lib/upload/pickers';
import { checkFile, upload, useUpload, type PickedFile } from '@/lib/upload/store';

const KIND_TINT: Record<string, { bg: string; fg: string }> = {
  PDF: { bg: '#FDE8EC', fg: '#E5484D' },
  JPG: { bg: '#E3EEFC', fg: Colors.blue },
  PNG: { bg: '#EEE9FC', fg: '#7C5CE0' },
};

/** Figma "Upload / 4 · Files selected". The chosen files become pages of one record. */
export function FilesScreen() {
  const insets = useSafeAreaInsets();
  const files = useUpload((s) => s.files);
  const [adding, setAdding] = useState(false);
  const [compressing, setCompressing] = useState<string | null>(null);

  const ready = files.filter((f) => !f.problem);
  const attention = files.filter((f) => f.problem);
  const total = files.reduce((n, f) => n + f.size, 0);

  useEffect(() => {
    if (files.length === 0 && router.canGoBack()) router.back();
  }, [files.length]);

  async function addMore(pick: () => Promise<Parameters<typeof upload.addFiles>[0]>) {
    setAdding(false);
    try {
      const picked = await pick();
      const { rejected } = upload.addFiles(picked);
      if (rejected.length) {
        Alert.alert(
          `${plural(rejected.length, 'file')} skipped`,
          rejected.map((f) => `${f.name}: ${f.problem?.message}`).join('\n'),
        );
        upload.clearRejected();
      }
    } catch (e) {
      Alert.alert('Couldn’t add files', e instanceof Error ? e.message : String(e));
    }
  }

  async function compress(f: PickedFile) {
    setCompressing(f.id);
    try {
      const smaller = await compressImage(f);
      if (!smaller) return;
      upload.replaceFile(f.id, checkFile(smaller));
    } catch (e) {
      Alert.alert('Couldn’t compress', e instanceof Error ? e.message : String(e));
    } finally {
      setCompressing(null);
    }
  }

  const tooLarge = attention[0];
  const canCompress = tooLarge?.mime.startsWith('image/');

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      <View style={{ paddingTop: insets.top }}>
        <ScreenHeader title="Files selected" />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <GlassView variant="field" style={styles.summary}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.summaryTitle}>
              {plural(files.length, 'file')} · {formatBytes(total)}
            </Text>
            <Text style={styles.summaryMeta}>
              {ready.length} ready{attention.length ? ` · ${attention.length} need${attention.length === 1 ? 's' : ''} attention` : ''}
            </Text>
          </View>
          <Pressable onPress={() => setAdding(true)} style={styles.addMore} accessibilityRole="button">
            <PlusIcon size={18} color={Colors.blue} strokeWidth={2.2} />
            <Text style={styles.addMoreText}>Add more</Text>
          </Pressable>
        </GlassView>

        {files.map((f) => {
          const kind = fileKind(f.mime, f.name);
          const tint = KIND_TINT[kind] ?? { bg: '#E3F4EA', fg: '#22A55B' };
          return (
            <View key={f.id} style={[styles.fileRow, Shadows.cardSmall, f.problem && styles.fileRowWarn]}>
              <View style={[styles.thumb, { backgroundColor: tint.bg }]}>
                {f.mime.startsWith('image/') ? (
                  <Image source={{ uri: f.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : (
                  <FileIcon size={22} color={tint.fg} />
                )}
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.fileName} numberOfLines={1}>
                  {f.name}
                </Text>
                <View style={styles.metaRow}>
                  <StatusDot tone={f.problem ? 'warn' : 'ok'} size={14} />
                  <Text style={[styles.fileMeta, f.problem && { color: Colors.warningText }]} numberOfLines={1}>
                    {kind} · {f.problem ? f.problem.message : formatBytes(f.size)}
                  </Text>
                </View>
              </View>
              {compressing === f.id ? (
                <ActivityIndicator color={Colors.blue} />
              ) : (
                <Pressable
                  onPress={() => upload.removeFile(f.id)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${f.name}`}
                  style={styles.remove}>
                  <CloseIcon size={12} color={Colors.textSecondary} strokeWidth={2.6} />
                </Pressable>
              )}
            </View>
          );
        })}

        {tooLarge ? (
          <View style={styles.warn}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.warnTitle} numberOfLines={1}>
                {tooLarge.name} is too large
              </Text>
              <Text style={styles.warnCopy}>
                {canCompress
                  ? 'We can make the photo smaller for you, or you can skip it for now.'
                  : 'Files over 25 MB can’t be stored yet. Skip it for now.'}
              </Text>
            </View>
            <Pressable
              onPress={() => (canCompress ? compress(tooLarge) : upload.removeFile(tooLarge.id))}
              style={styles.warnButton}
              accessibilityRole="button">
              <Text style={styles.warnButtonText}>{canCompress ? 'Compress' : 'Skip'}</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.hint}>These files will be saved together as one record, in this order.</Text>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        <PrimaryButton
          label={`Continue with ${plural(ready.length, 'file')}`}
          icon={<ArrowRightIcon size={18} color={Colors.white} strokeWidth={2.2} />}
          disabled={ready.length === 0}
          onPress={() => {
            upload.dropProblemFiles();
            router.push('/upload/review');
          }}
        />
      </View>

      <Sheet visible={adding} onClose={() => setAdding(false)} title="Add more">
        <Panel>
          <ListRow title="Choose files" subtitle="PDFs and photos, including cloud drives" onPress={() => addMore(pickDocuments)} />
          <ListRow title="From gallery" subtitle="Pick photos" onPress={() => addMore(pickFromGallery)} />
          <ListRow title="Take photo" subtitle="Use the camera" onPress={() => addMore(takePhoto)} last />
        </Panel>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.screen, gap: Spacing.md, paddingBottom: 120 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xs,
  },
  summaryTitle: { fontFamily: Fonts.semiBold, fontSize: 17, color: Colors.text },
  summaryMeta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  addMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: Radius.round,
    backgroundColor: Colors.blueSoft,
  },
  addMoreText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.blue },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.white,
  },
  fileRowWarn: { borderColor: '#F5C46B' },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fileName: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fileMeta: { flexShrink: 1, fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  remove: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E6EAF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: 20,
    backgroundColor: Colors.warningBg,
  },
  warnTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.warningText },
  warnCopy: { fontFamily: Fonts.regular, fontSize: 12, lineHeight: 17, color: Colors.warningText },
  warnButton: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: Colors.white,
    justifyContent: 'center',
  },
  warnButtonText: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.warningText },
  hint: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary, textAlign: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Spacing.screen },
});
