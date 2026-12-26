import { createAppError } from '@/lib/errors';

export interface ScanResult {
  status: 'success' | 'cancel';
  uris: string[];
}

export interface ScanOptions {
  maxPages?: number;
  quality?: number;
}

export async function scanDocuments(
  _options: ScanOptions = {}
): Promise<ScanResult> {
  throw createAppError(
    'SCAN_FAILED',
    'Pemindai kamera ML Kit hanya berjalan di aplikasi Android (dev client / APK).'
  );
}
