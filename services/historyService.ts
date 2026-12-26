import * as SQLite from 'expo-sqlite';
import { DB_NAME } from '@/lib/constants';
import { toAppError } from '@/lib/errors';
import { deleteFileSafe, fileExists } from '@/services/fileService';
import type {
  ExportResult,
  HistoryItem,
  HistoryItemWithStatus,
  SourceType,
} from '@/types/document';

interface HistoryRow {
  id: string;
  file_name: string;
  file_uri: string;
  source_type: SourceType;
  page_count: number;
  size_bytes: number;
  created_at: string;
}

const CREATE_SCHEMA_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS history_items (
    id          TEXT PRIMARY KEY NOT NULL,
    file_name   TEXT NOT NULL CHECK (length(trim(file_name)) > 0),
    file_uri    TEXT NOT NULL CHECK (length(trim(file_uri)) > 0),
    source_type TEXT NOT NULL CHECK (source_type IN ('scan', 'merge', 'delete')),
    page_count  INTEGER NOT NULL CHECK (page_count >= 1),
    size_bytes  INTEGER NOT NULL CHECK (size_bytes >= 0),
    created_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_history_items_created_at
    ON history_items (created_at DESC);
`;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(CREATE_SCHEMA_SQL);
      return db;
    })();
  }
  return dbPromise;
}

function mapRow(row: HistoryRow): HistoryItem {
  return {
    id: row.id,
    fileName: row.file_name,
    fileUri: row.file_uri,
    sourceType: row.source_type,
    pageCount: row.page_count,
    sizeBytes: row.size_bytes,
    createdAt: row.created_at,
  };
}

export async function initHistoryDb(): Promise<void> {
  try {
    await getDb();
  } catch (error) {
    dbPromise = null;
    console.warn('[historyService] Gagal inisialisasi database lokal:', error);
  }
}

export async function addHistoryItem(result: ExportResult): Promise<HistoryItem> {
  try {
    const db = await getDb();
    const item: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fileName: result.sanitizedName,
      fileUri: result.uri,
      sourceType: result.source,
      pageCount: Math.max(1, result.pageCount),
      sizeBytes: Math.max(0, result.sizeBytes),
      createdAt: new Date().toISOString(),
    };

    await db.runAsync(
      `INSERT INTO history_items (id, file_name, file_uri, source_type, page_count, size_bytes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.fileName,
        item.fileUri,
        item.sourceType,
        item.pageCount,
        item.sizeBytes,
        item.createdAt,
      ]
    );

    return item;
  } catch (error) {
    console.warn('[historyService] Gagal menyimpan entri riwayat:', error);
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function listHistoryItems(): Promise<HistoryItemWithStatus[]> {
  try {
    const db = await getDb();
    const rows = await db.getAllAsync<HistoryRow>(
      `SELECT id, file_name, file_uri, source_type, page_count, size_bytes, created_at
       FROM history_items
       ORDER BY created_at DESC`
    );

    return rows.map((row) => {
      const item = mapRow(row);
      return {
        ...item,
        fileExists: fileExists(item.fileUri),
      };
    });
  } catch (error) {
    console.warn('[historyService] Gagal membaca daftar riwayat:', error);
    return [];
  }
}

export async function deleteHistoryItem(
  id: string,
  deleteFile: boolean = true
): Promise<void> {
  try {
    const db = await getDb();
    const existing = await db.getAllAsync<Pick<HistoryRow, 'file_uri'>>(
      `SELECT file_uri FROM history_items WHERE id = ?`,
      [id]
    );

    if (deleteFile && existing.length > 0 && existing[0].file_uri) {
      deleteFileSafe(existing[0].file_uri);
    }

    await db.runAsync(`DELETE FROM history_items WHERE id = ?`, [id]);
  } catch (error) {
    console.warn('[historyService] Gagal menghapus entri riwayat:', error);
  }
}
