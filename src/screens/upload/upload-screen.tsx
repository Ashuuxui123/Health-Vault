import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView } from '@/components/glass-view';
import {
  CameraIcon,
  CloseIcon,
  CloudIcon,
  FileIcon,
  FileUploadIcon,
  FolderLineIcon,
  GalleryIcon,
  InfoIcon,
  LockIcon,
  ScanLineIcon,
  StatusDot,
  WifiOffIcon,
  ChevronRightLineIcon,
} from '@/components/line-icons';
import { TAB_BAR_CLEARANCE } from '@/components/tab-bar';
import {
  GlassIconButton,
  ListRow,
  Panel,
  PrimaryButton,
  SecondaryButton,
  Sheet,
  SkyBackground,
} from '@/components/ui';
import { Colors, Fonts, Radius, Shadows, Spacing } from '@/constants/theme';
import { formatBytes, formatDate, plural } from '@/lib/format';
import { RECORD_TYPES } from '@/lib/records/model';
import { pickDocuments, pickFromGallery, takePhoto } from '@/lib/upload/pickers';
import { discardSave, retrySave } from '@/lib/upload/save';
import { getUploadState, upload, useUpload, type SaveJob } from '@/lib/upload/store';

const art = {
  hero: require('@/assets/images/upload/hero.png'),
  mascot: require('@/assets/images/upload/mascot-saved.png'),
  cloudError: require('@/assets/images/upload/cloud-error.png'),
  fileWarning: require('@/assets/images/upload/file-warning.png'),
};

/** After picking: one clean file goes straight to Review; anything else to Files selected. */
export function continueAfterPick() {
  const { files } = getUploadState();
  if (files.length === 0) return;
  if (files.length === 1 && !files[0].problem) router.push('/upload/review');
  else router.push('/upload/files');
}

/** Upload tab (Figma "Upload / 1 · Upload Records", and 6–9 while saving). */
export function UploadScreen() {
  const job = useUpload((s) => s.job);
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SkyBackground />
      {job.status === 'idle' ? <UploadHome /> : <SaveProgress job={job} />}
    </View>
  );
}

function UploadHome() {
  const insets = useSafeAreaInsets();
  const rejected = useUpload((s) => s.rejected);
  const accepted = useUpload((s) => s.files);
  const [busy, setBusy] = useState(false);

  async function add(pick: () => Promise<Parameters<typeof upload.addFiles>[0]>) {
    if (busy) return;
    setBusy(true);
    try {
      upload.clearSelection();
      const picked = await pick();
      if (!picked.length) return;
      const { rejected: bad } = upload.addFiles(picked);
      if (bad.length === 0) continueAfterPick();
    } catch (e) {
      Alert.alert('Couldn’t open that', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const sources: { label: string; icon: ReactNode; onPress: () => void }[] = [
    { label: 'Scan\nDocument', icon: <ScanLineIcon size={28} color={Colors.blue} />, onPress: () => router.push('/upload/scan') },
    { label: 'Take\nPhoto', icon: <CameraIcon size={28} color={Colors.blue} />, onPress: () => add(takePhoto) },
    { label: 'From\nGallery', icon: <GalleryIcon size={28} color={Colors.blue} />, onPress: () => add(pickFromGallery) },
    { label: 'From\nCloud', icon: <CloudIcon size={28} color={Colors.blue} />, onPress: () => add(pickDocuments) },
  ];

  return (
    <>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.xs, paddingBottom: TAB_BAR_CLEARANCE + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={{ flex: 1, gap: Spacing.sm, paddingTop: 13 }}>
            <Text style={styles.heroTitle}>Upload Records</Text>
            <Text style={styles.heroCopy}>
              Add your medical documents and keep them organized in one place.
            </Text>
          </View>
          <Image source={art.hero} style={styles.heroArt} contentFit="contain" />
        </View>

        <GlassView variant="field" style={styles.dropCard}>
          <View style={styles.dashed}>
            <FileUploadIcon size={40} color={Colors.blue} strokeWidth={1.6} />
            <View style={{ alignItems: 'center', gap: 6, marginTop: Spacing.sm }}>
              <Text style={styles.dropTitle}>Upload Your Medical Records</Text>
              <Text style={styles.dropCopy}>Pick PDFs or photos, or use one of the options below</Text>
            </View>
            <PrimaryButton
              label="Choose Files"
              icon={busy ? <ActivityIndicator color={Colors.white} /> : <FolderLineIcon size={20} color={Colors.white} />}
              onPress={() => add(pickDocuments)}
              style={{ marginTop: Spacing.md, width: 188 }}
            />
          </View>
        </GlassView>

        <View style={styles.sources}>
          {sources.map((s) => (
            <Pressable
              key={s.label}
              onPress={s.onPress}
              accessibilityRole="button"
              accessibilityLabel={s.label.replace('\n', ' ')}
              style={({ pressed }) => [styles.source, Shadows.cardSmall, pressed && { opacity: 0.8 }]}>
              {s.icon}
              <Text style={styles.sourceLabel}>{s.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: Spacing.md }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Supported Files</Text>
            <View style={styles.maxRow}>
              <Text style={styles.maxText}>Max 25 MB per file</Text>
              <InfoIcon size={18} color={Colors.textSecondary} />
            </View>
          </View>
          <View style={styles.typesRow}>
            {[
              ['PDF', '#E5484D'],
              ['JPG', Colors.blue],
              ['PNG', '#7C5CE0'],
              ['HEIC', '#22A55B'],
            ].map(([label, color]) => (
              <View key={label} style={styles.typeChip}>
                <FileIcon size={18} color={color} />
                <Text style={styles.typeChipText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Panel style={styles.privacyCard}>
          <View style={styles.privacyIcon}>
            <LockIcon size={24} color={Colors.blue} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.privacyTitle}>Private to your account</Text>
            <Text style={styles.privacyCopy}>
              Only you can open the files you add. Sort them into hospitals and treatment folders as you save.
            </Text>
          </View>
        </Panel>
      </ScrollView>

      <Sheet
        visible={rejected.length > 0}
        onClose={() => upload.clearRejected()}
        cancelLabel={null}>
        <View style={{ alignItems: 'center', gap: Spacing.md }}>
          <Image source={art.fileWarning} style={{ width: 80, height: 80 }} contentFit="contain" />
          <Text style={styles.sheetTitle}>
            {plural(rejected.length, 'file')} can’t be added
          </Text>
          <Text style={styles.sheetCopy}>
            Health Vault accepts PDF, JPG, PNG and HEIC files up to 25 MB each.
          </Text>
        </View>
        <Panel>
          {rejected.map((f, i) => (
            <ListRow
              key={f.id}
              icon={<StatusDot tone="error" />}
              title={f.name}
              subtitle={f.problem?.message}
              last={i === rejected.length - 1}
            />
          ))}
        </Panel>
        <View style={{ gap: Spacing.md }}>
          <PrimaryButton
            label="Choose other files"
            onPress={() => {
              upload.clearRejected();
              add(pickDocuments);
            }}
          />
          {accepted.length > 0 ? (
            <SecondaryButton
              label={`Skip and continue with ${plural(accepted.length, 'file')}`}
              onPress={() => {
                upload.clearRejected();
                continueAfterPick();
              }}
            />
          ) : (
            <SecondaryButton label="Cancel" onPress={() => upload.clearRejected()} />
          )}
        </View>
      </Sheet>
    </>
  );
}

type ActiveJob = Exclude<SaveJob, { status: 'idle' }>;

function SaveProgress({ job }: { job: ActiveJob }) {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const pct = job.bytesTotal ? Math.round((job.bytesDone / job.bytesTotal) * 100) : 0;
  const type = RECORD_TYPES[job.record_type];
  const filedUnder = [job.providerName, job.folderName].filter(Boolean).join(' › ');

  const top = (
    <View style={styles.progressHeader}>
      <View style={{ width: 40 }}>
        {job.status === 'saved' ? (
          <GlassIconButton label="Close" onPress={() => upload.reset()}>
            <CloseIcon color={Colors.white} size={20} strokeWidth={2.2} />
          </GlassIconButton>
        ) : null}
      </View>
      <Text style={styles.progressHeaderTitle}>{job.status === 'saved' ? '' : 'Saving record'}</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const fileCard = (failed: boolean) => (
    <View style={[styles.fileCard, Shadows.card, failed && { borderColor: '#F3B4B4' }]}>
      <View style={[styles.fileTile, { backgroundColor: type.tint.bg }]}>
        <FileIcon size={22} color={type.tint.fg} />
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={styles.rowBetween}>
          <Text style={styles.fileTitle} numberOfLines={1}>
            {job.title}
          </Text>
          <Text style={[styles.pct, failed && { color: Colors.dangerText }]}>{pct}%</Text>
        </View>
        {failed ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <StatusDot tone="error" size={14} />
            <Text style={[styles.fileMeta, { color: Colors.dangerText }]}>Stopped at {pct}%</Text>
          </View>
        ) : (
          <Text style={styles.fileMeta}>
            {plural(job.pages, 'page')} · {formatBytes(job.bytesDone)} of {formatBytes(job.bytesTotal)}
          </Text>
        )}
        <View style={styles.track}>
          <View
            style={[
              styles.bar,
              { width: `${Math.max(pct, 3)}%`, backgroundColor: failed ? '#E5484D' : Colors.blue },
            ]}
          />
        </View>
      </View>
    </View>
  );

  const bottom = { paddingBottom: TAB_BAR_CLEARANCE + insets.bottom };

  if (job.status === 'saving') {
    const steps: { title: string; sub: string; state: 'done' | 'active' | 'todo' }[] = [
      {
        title: 'Uploading securely',
        sub: 'Only you can open these files',
        state: job.step === 'uploading' ? 'active' : 'done',
      },
      {
        title: 'Filing it in your vault',
        sub: filedUnder || type.plural,
        state: job.step === 'filing' ? 'active' : job.step === 'done' ? 'done' : 'todo',
      },
    ];
    return (
      <View style={[styles.flex, { paddingTop: insets.top }]}>
        {top}
        <View style={[styles.content, styles.flex, bottom]}>
          {fileCard(false)}
          <Panel>
            {steps.map((s, i) => (
              <ListRow
                key={s.title}
                icon={
                  s.state === 'done' ? (
                    <StatusDot tone="ok" size={20} />
                  ) : s.state === 'active' ? (
                    <ActivityIndicator color={Colors.blue} />
                  ) : (
                    <View style={styles.todoDot} />
                  )
                }
                title={s.title}
                subtitle={s.sub}
                last={i === steps.length - 1}
              />
            ))}
          </Panel>
          <View style={styles.lockLine}>
            <LockIcon size={16} color={Colors.success} />
            <Text style={styles.lockText}>Only you can see this record</Text>
          </View>
          <View style={styles.flex} />
          <Text style={styles.leaveCopy}>You can leave this screen. It keeps saving while the app is open.</Text>
          <SecondaryButton label="Keep using the app" onPress={() => router.navigate('/records')} />
        </View>
      </View>
    );
  }

  if (job.status === 'saved') {
    return (
      <View style={[styles.flex, { paddingTop: insets.top }]}>
        {top}
        <ScrollView contentContainerStyle={[styles.content, bottom]}>
          <View style={{ alignItems: 'center', gap: Spacing.sm }}>
            <Image source={art.mascot} style={{ width: 160, height: 160 }} contentFit="contain" />
            <Text style={styles.bigTitle}>Saved to your vault</Text>
            <Text style={styles.bigCopy}>
              {filedUnder ? `Filed under ${filedUnder.replace(' › ', ' and ')}.` : `Filed under ${type.plural}.`}
            </Text>
          </View>
          <Pressable
            onPress={() => openSaved(job.recordId)}
            accessibilityRole="button"
            style={[styles.savedCard, Shadows.card]}>
            <View style={styles.savedArt}>
              <Image source={type.image} style={{ width: 32, height: 32 }} contentFit="contain" />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.fileTitle} numberOfLines={1}>
                {job.title}
              </Text>
              <Text style={styles.fileMeta} numberOfLines={1}>
                {[job.providerName, formatDate(job.record_date)].filter(Boolean).join(' · ')}
              </Text>
              <View style={[styles.tag, { backgroundColor: '#EEF1F5' }]}>
                <Text style={styles.tagText}>{type.label}</Text>
              </View>
            </View>
            <ChevronRightLineIcon size={18} color={Colors.textSecondary} />
          </Pressable>
          <View style={styles.buttonRow}>
            <SecondaryButton label="Upload another" style={styles.flex} onPress={() => upload.reset()} />
            <PrimaryButton label="View record" style={styles.flex} onPress={() => openSaved(job.recordId)} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // Failed
  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      {top}
      <View style={[styles.content, styles.flex, bottom]}>
        <View style={{ alignItems: 'center', gap: Spacing.sm }}>
          <Image source={art.cloudError} style={{ width: 110, height: 110 }} contentFit="contain" />
          <Text style={styles.bigTitle}>{job.offline ? 'Upload paused' : 'Couldn’t save'}</Text>
          <Text style={styles.bigCopy}>{job.error}</Text>
        </View>
        {job.offline ? (
          <View style={styles.offline}>
            <WifiOffIcon size={18} color={Colors.warningText} />
            <Text style={styles.offlineText}>No internet connection</Text>
          </View>
        ) : null}
        {fileCard(true)}
        <View style={styles.flex} />
        <PrimaryButton label="Retry now" onPress={() => retrySave(qc)} />
        <SecondaryButton
          label="Discard upload"
          onPress={() =>
            Alert.alert('Discard this upload?', 'Pages saved so far will be removed.', [
              { text: 'Keep', style: 'cancel' },
              { text: 'Discard', style: 'destructive', onPress: () => discardSave(qc) },
            ])
          }
        />
      </View>
    </View>
  );
}

function openSaved(_recordId: string | null) {
  upload.reset();
  // The record screen comes in the next change; until then show it in Records.
  router.navigate('/records');
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: Spacing.screen, gap: Spacing.lg + 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  hero: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xs },
  heroTitle: { fontFamily: Fonts.semiBold, fontSize: 28, color: Colors.white },
  heroCopy: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20, color: Colors.textOnDarkSoft },
  heroArt: { width: 128, height: 128 },
  dropCard: { borderRadius: 28, padding: 13 },
  dashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(31, 111, 235, 0.45)',
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: Spacing.lg,
  },
  dropTitle: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.text, textAlign: 'center' },
  dropCopy: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  sources: { flexDirection: 'row', gap: 8 },
  source: {
    flex: 1,
    height: 108,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sourceLabel: { fontFamily: Fonts.medium, fontSize: 13, lineHeight: 16, color: Colors.text, textAlign: 'center' },
  sectionTitle: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.text },
  maxRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  maxText: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  typesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: Radius.round,
    backgroundColor: 'rgba(255,255,255,0.92)',
    ...Shadows.cardSmall,
  },
  typeChipText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.text },
  privacyCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg },
  privacyIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.text },
  privacyCopy: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18, color: Colors.textSecondary },
  sheetTitle: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.text, textAlign: 'center' },
  sheetCopy: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 19, color: Colors.textSecondary, textAlign: 'center' },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  progressHeaderTitle: { fontFamily: Fonts.semiBold, fontSize: 17, color: Colors.white },
  fileCard: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.white,
  },
  fileTile: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  fileTitle: { flex: 1, fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.text },
  fileMeta: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.textSecondary },
  pct: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.blue },
  track: { height: 6, borderRadius: 3, backgroundColor: '#E6EAF0', overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
  todoDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#B8C0CC' },
  lockLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  lockText: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  leaveCopy: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  bigTitle: { fontFamily: Fonts.semiBold, fontSize: 22, color: Colors.text, textAlign: 'center' },
  bigCopy: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 20, color: Colors.textSecondary, textAlign: 'center' },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
  },
  savedArt: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontFamily: Fonts.medium, fontSize: 11, color: Colors.textSecondary },
  buttonRow: { flexDirection: 'row', gap: Spacing.md },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md + 2,
    borderRadius: 16,
    backgroundColor: Colors.warningBg,
  },
  offlineText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.warningText },
});
