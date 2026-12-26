import type { AppError, AppErrorCode } from '@/types/document';

const ERROR_MAP: Record<AppErrorCode, Omit<AppError, 'code'>> = {
  CAMERA_PERMISSION_DENIED: {
    title: 'Izin kamera diperlukan',
    message: 'Izin kamera diperlukan untuk memindai dokumen. Aktifkan di Pengaturan HP.',
    recoverableAction: 'open_settings',
  },
  SCAN_FAILED: {
    title: 'Pemindaian gagal',
    message: 'Kamera pemindai belum bisa dibuka atau terhenti. Coba lagi sebentar.',
    recoverableAction: 'retry',
  },
  FILE_NOT_PDF: {
    title: 'Bukan file PDF',
    message: 'File yang dipilih bukan PDF yang valid. Pilih berkas berakhiran .pdf.',
    recoverableAction: 'pick_again',
  },
  FILE_TOO_LARGE: {
    title: 'Ukuran file terlalu besar',
    message: 'Batas aman v1 maksimal 30 halaman atau 25 MB per proses agar aplikasi tetap ringan.',
    recoverableAction: 'pick_again',
  },
  PAGE_LIMIT_EXCEEDED: {
    title: 'Melebihi batas halaman',
    message: 'Batas aman v1 maksimal 30 halaman atau 25 MB per proses agar aplikasi tetap ringan.',
    recoverableAction: 'pick_again',
  },
  PDF_ENCRYPTED: {
    title: 'PDF terkunci password',
    message: 'File ini terkunci password. Scanin v1 belum mendukung PDF terenkripsi.',
    recoverableAction: 'pick_again',
  },
  PDF_CORRUPTED: {
    title: 'File tidak bisa dibaca',
    message: 'File tidak dapat dibaca atau bukan PDF yang valid.',
    recoverableAction: 'pick_again',
  },
  STORAGE_FULL: {
    title: 'Penyimpanan penuh',
    message: 'Penyimpanan perangkat tidak cukup untuk menyimpan PDF.',
    recoverableAction: 'retry',
  },
  EXPORT_FAILED: {
    title: 'Gagal menyimpan PDF',
    message: 'PDF belum berhasil dibuat atau dibagikan. Coba lagi.',
    recoverableAction: 'retry',
  },
  INSUFFICIENT_PAGES: {
    title: 'Halaman belum cukup',
    message: 'Minimal 1 halaman harus tersisa untuk menyimpan PDF.',
  },
};

export function createAppError(
  code: AppErrorCode,
  customMessage?: string
): AppError {
  const base = ERROR_MAP[code];
  return {
    code,
    title: base.title,
    message: customMessage ?? base.message,
    recoverableAction: base.recoverableAction,
  };
}

export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as AppError).code === 'string' &&
    (error as AppError).code in ERROR_MAP &&
    'message' in error
  );
}

export function toAppError(
  error: unknown,
  fallbackCode: AppErrorCode = 'EXPORT_FAILED'
): AppError {
  if (isAppError(error)) return error;

  const raw = error instanceof Error ? error.message.toLowerCase() : '';
  if (raw.includes('enospc') || raw.includes('no space') || raw.includes('storage')) {
    return createAppError('STORAGE_FULL');
  }
  if (raw.includes('encrypt') || raw.includes('password')) {
    return createAppError('PDF_ENCRYPTED');
  }
  return createAppError(fallbackCode);
}
