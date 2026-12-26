import { toAppError } from '@/lib/errors';
import type {
  ExportResult,
  HistoryItem,
  HistoryItemWithStatus,
} from '@/types/document';

export async function initHistoryDb(): Promise<void> {
  // SQLite lokal (expo-sqlite) hanya berjalan di Android/iOS; preview web memakai list kosong.
}

export async function addHistoryItem(result: ExportResult): Promise<HistoryItem> {
  try {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fileName: result.sanitizedName,
      fileUri: result.uri,
      sourceType: result.source,
      pageCount: Math.max(1, result.pageCount),
      sizeBytes: Math.max(0, result.sizeBytes),
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function listHistoryItems(): Promise<HistoryItemWithStatus[]> {
  return [];
}

export async function deleteHistoryItem(
  _id: string,
  _deleteFile: boolean = true
): Promise<void> {}
