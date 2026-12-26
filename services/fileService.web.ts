import * as DocumentPicker from 'expo-document-picker';
import { createAppError, toAppError } from '@/lib/errors';
import { sanitizeFileName } from '@/lib/filename';

export interface PickedPdfFile {
  uri: string;
  name: string;
  sizeBytes: number;
}

const blobStore = new Map<string, { bytes: Uint8Array; name: string }>();

export function normalizeFileUri(uri: string): string {
  return uri;
}

export function fileExists(uri: string): boolean {
  return Boolean(uri && (blobStore.has(uri) || uri.startsWith('blob:') || uri.startsWith('data:')));
}

export function isManagedScaninUri(uri: string): boolean {
  return blobStore.has(uri);
}

export async function pickPdfFiles(multiple: boolean): Promise<PickedPdfFile[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/pdf',
    multiple,
    copyToCacheDirectory: false,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return [];
  }

  const picked: PickedPdfFile[] = [];
  for (const asset of result.assets) {
    const name = asset.name || 'dokumen.pdf';
    if (asset.file) {
      const buffer = await asset.file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      blobStore.set(url, { bytes, name });
      picked.push({ uri: url, name, sizeBytes: bytes.byteLength });
    } else {
      picked.push({
        uri: asset.uri,
        name,
        sizeBytes: typeof asset.size === 'number' ? asset.size : 0,
      });
    }
  }
  return picked;
}

export async function readFileBytes(uri: string): Promise<Uint8Array> {
  try {
    const cached = blobStore.get(uri);
    if (cached) return cached.bytes;

    const response = await fetch(uri);
    if (!response.ok) {
      throw createAppError('PDF_CORRUPTED', 'File tidak dapat dibaca di browser.');
    }
    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  } catch (error) {
    throw toAppError(error, 'PDF_CORRUPTED');
  }
}

export function writeTempPdf(
  rawFileName: string,
  bytes: Uint8Array
): { uri: string; sizeBytes: number; sanitizedName: string } {
  const sanitizedName = sanitizeFileName(rawFileName);
  const copy = new Uint8Array(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const uri = URL.createObjectURL(blob);
  blobStore.set(uri, { bytes: copy, name: sanitizedName });
  return { uri, sizeBytes: copy.byteLength, sanitizedName };
}

export function saveToDevice(
  sourceUri: string,
  rawFileName: string
): { savedUri: string; sizeBytes: number; sanitizedName: string } {
  const entry = blobStore.get(sourceUri);
  if (!entry) {
    throw createAppError('EXPORT_FAILED', 'File PDF sementara tidak ditemukan.');
  }

  const sanitizedName = sanitizeFileName(rawFileName);
  const blob = new Blob([new Uint8Array(entry.bytes)], { type: 'application/pdf' });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = sanitizedName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);

  return {
    savedUri: sourceUri,
    sizeBytes: entry.bytes.byteLength,
    sanitizedName,
  };
}

export async function downloadToUserFolder(
  sourceUri: string,
  rawFileName: string
): Promise<{ saved: boolean; fileName: string }> {
  const result = saveToDevice(sourceUri, rawFileName);
  return { saved: true, fileName: result.sanitizedName };
}

export async function sharePdf(uri: string): Promise<void> {
  const entry = blobStore.get(uri);
  if (!entry) {
    throw createAppError('EXPORT_FAILED', 'File PDF tidak ditemukan.');
  }

  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const pdfFile = new File([new Uint8Array(entry.bytes)], entry.name, {
    type: 'application/pdf',
  });

  if (nav?.share && nav.canShare?.({ files: [pdfFile] })) {
    try {
      await nav.share({ files: [pdfFile], title: entry.name });
      return;
    } catch {
      // Fallback ke unduh jika user menutup dialog share atau browser menolak
    }
  }

  saveToDevice(uri, entry.name);
}

export function deleteFileSafe(uri: string): boolean {
  if (!blobStore.has(uri)) return false;
  blobStore.delete(uri);
  URL.revokeObjectURL(uri);
  return true;
}

export function cleanupTempFiles(): void {
  for (const uri of blobStore.keys()) {
    URL.revokeObjectURL(uri);
  }
  blobStore.clear();
}
