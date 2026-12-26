-- Scanin v1 — Skema SQLite Lokal (expo-sqlite)
-- Lokasi database di perangkat: scanin.db
-- Catatan: 100% offline, tidak ada akun pengguna / RLS / sinkronisasi cloud.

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

-- Index untuk menampilkan daftar Riwayat terbaru di paling atas
CREATE INDEX IF NOT EXISTS idx_history_items_created_at
    ON history_items (created_at DESC);
