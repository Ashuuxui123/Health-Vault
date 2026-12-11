/**
 * Getting files into the app: the system file picker (which also reaches
 * iCloud Drive, Google Drive and other cloud apps), the photo library and the
 * camera. Each returns files in the shape the upload store takes.
 */
import * as DocumentPicker from 'expo-document-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking, Platform } from 'react-native';

import { newFileId, type FileSource, type PickedFile } from './store';

type NewFile = Omit<PickedFile, 'problem'>;

function guessMime(name: string, fallback = 'application/octet-stream') {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf':
      return 'application/pdf';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'webp':
      return 'image/webp';
    default:
      return fallback;
  }
}

function stamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/** Files, or cloud storage through the same system picker. */
export async function pickDocuments(): Promise<NewFile[]> {
  const res = await DocumentPicker.getDocumentAsync({
    type: '*/*',
    multiple: true,
    copyToCacheDirectory: true,
  });
  if (res.canceled) return [];
  return res.assets.map((a) => ({
    id: newFileId(),
    uri: a.uri,
    name: a.name,
    mime: (a.mimeType && a.mimeType !== 'application/octet-stream' ? a.mimeType : guessMime(a.name)).toLowerCase(),
    size: a.size ?? a.file?.size ?? 0,
    source: 'files' as const,
  }));
}

function fromImageAsset(a: ImagePicker.ImagePickerAsset, source: FileSource, i: number): NewFile {
  const name = a.fileName ?? `${source === 'camera' ? 'Photo' : 'Image'}-${stamp()}${i ? `-${i + 1}` : ''}.jpg`;
  return {
    id: newFileId(),
    uri: a.uri,
    name,
    mime: (a.mimeType ?? guessMime(name, 'image/jpeg')).toLowerCase(),
    size: a.fileSize ?? a.file?.size ?? 0,
    source,
    width: a.width,
    height: a.height,
  };
}

export async function pickFromGallery(): Promise<NewFile[]> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: 20,
    quality: 0.85,
    orderedSelection: true,
  });
  if (res.canceled) return [];
  return res.assets.map((a, i) => fromImageAsset(a, 'gallery', i));
}

function explainBlocked(what: string) {
  Alert.alert(
    `Allow ${what}`,
    `Health Vault needs ${what} to add documents. You can turn it on in Settings.`,
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ],
  );
}

/** One photo with the system camera. */
export async function takePhoto(): Promise<NewFile[]> {
  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      if (!perm.canAskAgain) explainBlocked('camera access');
      return [];
    }
  }
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
  if (res.canceled) return [];
  return res.assets.map((a, i) => fromImageAsset(a, 'camera', i));
}

/** A page captured on the Scan screen. */
export function scannedPage(uri: string, width: number, height: number, size: number, n: number): NewFile {
  return {
    id: newFileId(),
    uri,
    name: `Scan-${stamp()}-p${n}.jpg`,
    mime: 'image/jpeg',
    size,
    source: 'scan',
    width,
    height,
  };
}

/**
 * Shrinks a large photo to at most 2400px on its long side, saved as JPEG.
 * Returns null for files that can't be compressed (PDFs).
 */
export async function compressImage(file: PickedFile): Promise<PickedFile | null> {
  if (!file.mime.startsWith('image/')) return null;
  const ctx = ImageManipulator.manipulate(file.uri);
  const longSide = Math.max(file.width ?? 0, file.height ?? 0);
  if (!longSide || longSide > 2400) {
    if ((file.width ?? 0) >= (file.height ?? 0)) ctx.resize({ width: 2400 });
    else ctx.resize({ height: 2400 });
  }
  const image = await ctx.renderAsync();
  const out = await image.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  const size = await sizeOf(out.uri);
  return {
    id: file.id,
    uri: out.uri,
    name: file.name.replace(/\.\w+$/, '') + '.jpg',
    mime: 'image/jpeg',
    size,
    source: file.source,
    width: out.width,
    height: out.height,
  };
}

export async function sizeOf(uri: string): Promise<number> {
  if (Platform.OS === 'web' || !uri.startsWith('file:')) {
    return (await (await fetch(uri)).blob()).size;
  }
  const { File } = await import('expo-file-system');
  return new File(uri).size ?? 0;
}
