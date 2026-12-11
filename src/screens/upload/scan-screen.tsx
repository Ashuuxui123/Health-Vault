import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraIcon, CloseIcon, FlashIcon } from '@/components/line-icons';
import { GlassIconButton, PrimaryButton, SecondaryButton } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { plural } from '@/lib/format';
import { scannedPage, sizeOf } from '@/lib/upload/pickers';
import { getUploadState, upload, type PickedFile } from '@/lib/upload/store';

/**
 * Figma "Upload / 3 · Scan document". Takes one photo per page; the pages are
 * saved together as one record. (The Figma "Auto" page detection needs an
 * on-device document scanner and is left for later; this is manual capture.)
 */
export function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [pages, setPages] = useState<PickedFile[]>([]);
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  // Opened from "Review record" to add pages to a record already in progress.
  const adding = Boolean(useLocalSearchParams<{ add?: string }>().add) || getUploadState().draft !== null;

  async function capture() {
    if (!camera.current || busy) return;
    setBusy(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.7 });
      if (photo) {
        const size = await sizeOf(photo.uri).catch(() => 0);
        setPages((p) => [...p, scannedPage(photo.uri, photo.width, photo.height, size, p.length + 1)]);
      }
    } finally {
      setBusy(false);
    }
  }

  function done() {
    if (pages.length === 0) return router.back();
    upload.addFiles(pages);
    if (adding) router.back();
    else router.replace('/upload/review');
  }

  if (!permission) {
    return <View style={styles.root} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <View style={[styles.topBar, { top: insets.top }]}>
          <GlassIconButton label="Close" dark onPress={() => router.back()}>
            <CloseIcon color={Colors.white} size={20} strokeWidth={2.2} />
          </GlassIconButton>
        </View>
        <View style={styles.permission}>
          <CameraIcon size={44} color={Colors.white} />
          <Text style={styles.permTitle}>Allow camera to scan</Text>
          <Text style={styles.permCopy}>
            Health Vault uses the camera only while you scan. Photos stay private to your account.
          </Text>
          {permission.canAskAgain ? (
            <PrimaryButton label="Allow camera" onPress={requestPermission} style={{ alignSelf: 'stretch' }} />
          ) : (
            <PrimaryButton label="Open Settings" onPress={() => Linking.openSettings()} style={{ alignSelf: 'stretch' }} />
          )}
          <SecondaryButton label="Not now" tone="grey" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <GlassIconButton label="Close" dark onPress={() => router.back()}>
          <CloseIcon color={Colors.white} size={20} strokeWidth={2.2} />
        </GlassIconButton>
        <View style={styles.modePill}>
          <Text style={styles.modeText}>Scan pages</Text>
        </View>
        <GlassIconButton label={torch ? 'Turn light off' : 'Turn light on'} dark onPress={() => setTorch((t) => !t)}>
          <FlashIcon color={torch ? '#FACC15' : Colors.white} size={20} />
        </GlassIconButton>
      </View>

      <View style={styles.viewfinder}>
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          animateShutter
          onCameraReady={() => setReady(true)}
        />
        <View pointerEvents="none" style={styles.frame} />
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            {pages.length ? `Page ${pages.length} added · next page` : 'Fit the page inside the frame'}
          </Text>
        </View>
      </View>

      <View style={[styles.controls, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
        <View style={styles.thumbBox}>
          {pages.length ? (
            <>
              <Image source={{ uri: pages[pages.length - 1].uri }} style={styles.thumb} contentFit="cover" />
              <View style={styles.thumbBadge}>
                <Text style={styles.thumbBadgeText}>{pages.length}</Text>
              </View>
              <Text style={styles.thumbLabel}>{plural(pages.length, 'page')}</Text>
            </>
          ) : null}
        </View>
        <Pressable
          onPress={capture}
          disabled={!ready || busy}
          accessibilityRole="button"
          accessibilityLabel="Take picture of page"
          style={styles.shutter}>
          {busy ? <ActivityIndicator color={Colors.navy} /> : <View style={styles.shutterInner} />}
        </Pressable>
        <View style={styles.doneBox}>
          <PrimaryButton label="Done" small onPress={done} disabled={pages.length === 0} style={{ width: 76 }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.viewerBg },
  center: { justifyContent: 'center' },
  topBar: { position: 'absolute', left: Spacing.screen },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.sm,
  },
  modePill: {
    height: 36,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
  },
  modeText: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.white },
  viewfinder: {
    flex: 1,
    marginHorizontal: Spacing.screen,
    marginTop: Spacing.md,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: '68%',
    aspectRatio: 0.76,
    borderWidth: 3,
    borderColor: '#4F95EA',
    borderRadius: 6,
  },
  hint: {
    position: 'absolute',
    bottom: 18,
    paddingHorizontal: 16,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(17,24,39,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
  },
  hintText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.white },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
  },
  thumbBox: { width: 76, alignItems: 'flex-start' },
  thumb: { width: 50, height: 64, borderRadius: 6, backgroundColor: Colors.white },
  thumbBadge: {
    position: 'absolute',
    left: 40,
    top: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbBadgeText: { fontFamily: Fonts.semiBold, fontSize: 10, color: Colors.white },
  thumbLabel: { fontFamily: Fonts.regular, fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.white },
  doneBox: { width: 76, alignItems: 'flex-end' },
  permission: { paddingHorizontal: Spacing.xl, alignItems: 'center', gap: Spacing.md },
  permTitle: { fontFamily: Fonts.semiBold, fontSize: 20, color: Colors.white, textAlign: 'center' },
  permCopy: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});
