import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createElement, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseIcon, DownloadIcon, FileTextIcon, RotateIcon, ShareIcon } from '@/components/line-icons';
import { GlassIconButton, PrimaryButton } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { formatBytes } from '@/lib/format';
import { isImage, isPdf, openFile, shareFile, useFileUrls } from '@/lib/records/files';
import { useRecord } from '@/lib/records/hooks';
import type { RecordFile } from '@/lib/records/model';

/** Figma "View / 10–13 · Document viewer": swipe between pages, pinch to zoom (iPhone), rotate. */
export function ViewerScreen({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data: record } = useRecord(id);
  const files = record?.files ?? [];
  const { data: urls, isPending } = useFileUrls(files);
  const [index, setIndex] = useState(0);
  const [rotation, setRotation] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<RecordFile>>(null);

  const current = files[index];

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index && i >= 0 && i < files.length) setIndex(i);
  }

  function go(i: number) {
    setIndex(i);
    list.current?.scrollToIndex({ index: i, animated: true });
  }

  async function act(label: string, fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert(`Couldn’t ${label}`, e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <GlassIconButton label="Close" dark onPress={() => router.back()}>
          <CloseIcon color={Colors.white} size={20} strokeWidth={2.2} />
        </GlassIconButton>
        <Text style={styles.title}>{files.length ? `Page ${index + 1} of ${files.length}` : 'Document'}</Text>
        <GlassIconButton label="Share" dark onPress={() => current && act('share', () => shareFile(current))}>
          <ShareIcon color={Colors.white} size={18} />
        </GlassIconButton>
      </View>

      {!record || isPending ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.white} />
        </View>
      ) : (
        <FlatList
          ref={list}
          data={files}
          keyExtractor={(f) => f.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          renderItem={({ item }) => (
            <View style={{ width, flex: 1 }}>
              <Page
                file={item}
                url={urls?.[item.file_path]}
                rotation={rotation[item.id] ?? 0}
                onOpen={() => act('open it', () => openFile(item))}
              />
            </View>
          )}
        />
      )}

      {files.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {files.map((f, i) => (
            <Pressable
              key={f.id}
              onPress={() => go(i)}
              accessibilityLabel={`Page ${i + 1}`}
              style={[styles.thumb, i === index && styles.thumbOn]}>
              {isImage(f) && urls?.[f.file_path] ? (
                <Image source={{ uri: urls[f.file_path] }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <FileTextIcon size={16} color={Colors.textSecondary} />
              )}
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <View style={[styles.toolbar, { marginBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        <Tool
          label="Rotate"
          disabled={!current || !isImage(current)}
          onPress={() =>
            current && setRotation((r) => ({ ...r, [current.id]: ((r[current.id] ?? 0) + 90) % 360 }))
          }>
          <RotateIcon color={Colors.white} size={20} />
        </Tool>
        <Tool label="Save copy" onPress={() => current && act('save a copy', () => shareFile(current))}>
          <DownloadIcon color={Colors.white} size={20} />
        </Tool>
        <Tool label="Share" onPress={() => current && act('share', () => shareFile(current))}>
          <ShareIcon color={Colors.white} size={20} />
        </Tool>
      </View>

      {busy ? (
        <View style={styles.busy} pointerEvents="none">
          <ActivityIndicator color={Colors.white} />
        </View>
      ) : null}
    </View>
  );
}

function Page({
  file,
  url,
  rotation,
  onOpen,
}: {
  file: RecordFile;
  url: string | undefined;
  rotation: number;
  onOpen: () => void;
}) {
  if (!url) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.white} />
      </View>
    );
  }
  if (isImage(file)) {
    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.pageWrap}
        maximumZoomScale={4}
        minimumZoomScale={1}
        centerContent
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}>
        <Image
          source={{ uri: url }}
          style={[styles.pageImage, { transform: [{ rotate: `${rotation}deg` }] }]}
          contentFit="contain"
          accessibilityLabel={file.file_name ?? 'Page'}
        />
      </ScrollView>
    );
  }
  if (isPdf(file) && Platform.OS === 'web') {
    return (
      <View style={[styles.pageWrap, { flex: 1, alignItems: 'stretch' }]}>
        {createElement('iframe', {
          src: url,
          title: file.file_name ?? 'Document',
          style: { width: '100%', height: '100%', border: 'none', borderRadius: 8, background: '#fff' },
        })}
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <View style={styles.pdfCard}>
        <FileTextIcon size={40} color={Colors.blue} />
        <Text style={styles.pdfName} numberOfLines={2}>
          {file.file_name ?? 'Document'}
        </Text>
        <Text style={styles.pdfMeta}>
          {isPdf(file) ? 'PDF' : 'File'} · {formatBytes(file.file_size)}
        </Text>
        <PrimaryButton label={isPdf(file) ? 'Open PDF' : 'Open file'} small onPress={onOpen} style={{ alignSelf: 'stretch' }} />
      </View>
    </View>
  );
}

function Tool({
  label,
  onPress,
  disabled,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.tool, disabled && { opacity: 0.35 }]}>
      {children}
      <Text style={styles.toolText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.viewerBg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.sm,
  },
  title: { fontFamily: Fonts.semiBold, fontSize: 17, color: Colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  pageWrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  pageImage: { width: '100%', aspectRatio: 0.72, maxHeight: '100%' },
  pdfCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  pdfName: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.text, textAlign: 'center' },
  pdfMeta: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.sm },
  thumbs: { gap: 10, paddingHorizontal: Spacing.screen, paddingVertical: Spacing.md, flexGrow: 1, justifyContent: 'center' },
  thumb: {
    width: 40,
    height: 52,
    borderRadius: 6,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbOn: { borderColor: '#4F95EA', backgroundColor: Colors.white },
  toolbar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.screen,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tool: { alignItems: 'center', gap: 4, minWidth: 72 },
  toolText: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.white },
  busy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
});
