import { Directory, File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { OUTPUT_DIR_NAME, TEMP_DIR_NAME } from '@/lib/constants';
import { createAppError, toAppError } from '@/lib/errors';
import { sanitizeBaseFileName, sanitizeFileName } from '@/lib/filename';

function ensureDirectory(parent: Directory, name: string): Directory {
  const dir = new Directory(parent, name);
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export interface PickedPdfFile {
  uri: string;
  name: string;
  sizeBytes: number;
}

export async function pickPdfFiles(multiple: boolean): Promise<PickedPdfFile[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/pdf',
    multiple,
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return [];
  }

  return result.assets.map((asset) => {
    const uri = normalizeFileUri(asset.uri);
    let sizeBytes = typeof asset.size === 'number' ? asset.size : 0;
    if (sizeBytes <= 0) {
      try {
        sizeBytes = new File(uri).size || 0;
      } catch {
        sizeBytes = 0;
      }
    }
    return {
      uri,
      name: asset.name || 'dokumen.pdf',
      sizeBytes,
    };
  });
}

function getTempDir(): Directory {
  return ensureDirectory(Paths.cache, TEMP_DIR_NAME);
}

function getOutputDir(): Directory {
  return ensureDirectory(Paths.document, OUTPUT_DIR_NAME);
}

export function normalizeFileUri(uri: string): string {
  if (!uri) return uri;
  if (uri.startsWith('file://') || uri.startsWith('content://')) {
    return uri;
  }
  return `file://${uri}`;
}

export function fileExists(uri: string): boolean {
  try {
    if (!uri) return false;
    return new File(normalizeFileUri(uri)).exists;
  } catch {
    return false;
  }
}

export function isManagedScaninUri(uri: string): boolean {
  const normalized = normalizeFileUri(uri);
  return (
    normalized.includes(`/${OUTPUT_DIR_NAME}/`) ||
    normalized.includes(`/${TEMP_DIR_NAME}/`)
  );
}

export async function readFileBytes(uri: string): Promise<Uint8Array> {
  try {
    const file = new File(normalizeFileUri(uri));
    if (!file.exists) {
      throw createAppError('PDF_CORRUPTED', 'File tidak ditemukan di perangkat.');
    }
    return await file.bytes();
  } catch (error) {
    throw toAppError(error, 'PDF_CORRUPTED');
  }
}

export function writeTempPdf(
  rawFileName: string,
  bytes: Uint8Array
): { uri: string; sizeBytes: number; sanitizedName: string } {
  try {
    const sanitizedName = sanitizeFileName(rawFileName);
    const dir = getTempDir();
    const uniqueName = `${Date.now()}_${sanitizedName}`;
    const target = new File(dir, uniqueName);
    target.create({ intermediates: true, overwrite: true });
    target.write(bytes);
    return {
      uri: target.uri,
      sizeBytes: bytes.byteLength,
      sanitizedName,
    };
  } catch (error) {
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

function resolveUniqueOutputFile(dir: Directory, desiredName: string): { file: File; fileName: string } {
  const safeName = sanitizeFileName(desiredName);
  const base = sanitizeBaseFileName(safeName);
  let candidateName = safeName;
  let candidateFile = new File(dir, candidateName);
  let counter = 2;

  while (candidateFile.exists && counter < 200) {
    candidateName = `${base}_${counter}.pdf`;
    candidateFile = new File(dir, candidateName);
    counter += 1;
  }

  return { file: candidateFile, fileName: candidateName };
}

export function saveToDevice(
  sourceUri: string,
  rawFileName: string
): { savedUri: string; sizeBytes: number; sanitizedName: string } {
  try {
    const source = new File(normalizeFileUri(sourceUri));
    if (!source.exists) {
      throw createAppError('EXPORT_FAILED', 'File PDF sementara tidak ditemukan.');
    }

    const outputDir = getOutputDir();
    const { file: target, fileName } = resolveUniqueOutputFile(outputDir, rawFileName);
    source.copy(target);

    return {
      savedUri: target.uri,
      sizeBytes: target.size || source.size || 0,
      sanitizedName: fileName,
    };
  } catch (error) {
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function downloadToUserFolder(
  sourceUri: string,
  rawFileName: string
): Promise<{ saved: boolean; fileName: string }> {
  try {
    const pickedDir = await Directory.pickDirectoryAsync();
    if (!pickedDir) {
      return { saved: false, fileName: '' };
    }

    const source = new File(normalizeFileUri(sourceUri));
    if (!source.exists) {
      throw createAppError('EXPORT_FAILED', 'File PDF tidak ditemukan di perangkat.');
    }

    const bytes = await source.bytes();
    const safeName = sanitizeFileName(rawFileName);
    const base = sanitizeBaseFileName(safeName);

    let fileName = safeName;
    let writtenUri = '';
    try {
      const targetFile = pickedDir.createFile(fileName, 'application/pdf');
      targetFile.write(bytes);
      writtenUri = targetFile.uri;
    } catch {
      fileName = `${base}_${Date.now().toString().slice(-4)}.pdf`;
      const targetFile = pickedDir.createFile(fileName, 'application/pdf');
      targetFile.write(bytes);
      writtenUri = targetFile.uri;
    }

    // Pastikan byte benar-benar tertulis di folder pilihan user
    const verify = new File(writtenUri);
    const writtenSize = verify.size || 0;
    if (writtenSize <= 0 && bytes.byteLength > 0) {
      throw createAppError('EXPORT_FAILED', 'File gagal ditulis penuh ke folder pilihan.');
    }

    const actualName = verify.name || fileName;
    return { saved: true, fileName: actualName };
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('cancel') || msg.includes('dismiss') || msg.includes('abort')) {
      return { saved: false, fileName: '' };
    }
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function sharePdf(uri: string): Promise<void> {
  try {
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      throw createAppError('EXPORT_FAILED', 'Fitur berbagi tidak tersedia di perangkat ini.');
    }

    await Sharing.shareAsync(normalizeFileUri(uri), {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: 'Bagikan PDF',
    });
  } catch (error) {
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export function deleteFileSafe(uri: string): boolean {
  try {
    if (!uri || !isManagedScaninUri(uri)) {
      return false;
    }
    const file = new File(normalizeFileUri(uri));
    if (file.exists) {
      file.delete();
    }
    return true;
  } catch (error) {
    console.warn('[fileService] Gagal menghapus file lokal:', error);
    return false;
  }
}

export function cleanupTempFiles(): void {
  try {
    const dir = new Directory(Paths.cache, TEMP_DIR_NAME);
    if (!dir.exists) return;
    for (const entry of dir.list()) {
      try {
        entry.delete();
      } catch {
        // Abaikan file temp yang sedang terkunci OS
      }
    }
  } catch (error) {
    console.warn('[fileService] Gagal membersihkan cache sementara:', error);
  }
}
