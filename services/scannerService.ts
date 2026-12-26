import DocumentScanner, {
  ResponseType,
  ScanDocumentResponseStatus,
} from 'react-native-document-scanner-plugin';
import { MAX_PAGES } from '@/lib/constants';
import { createAppError } from '@/lib/errors';
import { normalizeFileUri } from '@/services/fileService';

export interface ScanResult {
  status: 'success' | 'cancel';
  uris: string[];
}

export interface ScanOptions {
  maxPages?: number;
  quality?: number;
}

export async function scanDocuments(
  options: ScanOptions = {}
): Promise<ScanResult> {
  const maxNumDocuments = Math.max(
    1,
    Math.min(MAX_PAGES, options.maxPages ?? MAX_PAGES)
  );
  const croppedImageQuality = options.quality ?? 90;

  try {
    const response = await DocumentScanner.scanDocument({
      croppedImageQuality,
      maxNumDocuments,
      responseType: ResponseType.ImageFilePath,
    });

    if (response.status === ScanDocumentResponseStatus.Cancel) {
      return { status: 'cancel', uris: [] };
    }

    const uris = (response.scannedImages ?? [])
      .filter((uri) => typeof uri === 'string' && uri.trim().length > 0)
      .map(normalizeFileUri);

    if (uris.length === 0) {
      return { status: 'cancel', uris: [] };
    }

    return { status: 'success', uris };
  } catch (error) {
    const raw = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (
      raw.includes('permission') ||
      raw.includes('camera') && raw.includes('denied') ||
      raw.includes('izin')
    ) {
      throw createAppError('CAMERA_PERMISSION_DENIED');
    }

    console.warn('[scannerService] Gagal memindai dokumen:', error);
    throw createAppError('SCAN_FAILED');
  }
}
