export type SourceType = 'scan' | 'merge' | 'delete';

export type AppErrorCode =
  | 'CAMERA_PERMISSION_DENIED'
  | 'SCAN_FAILED'
  | 'FILE_NOT_PDF'
  | 'FILE_TOO_LARGE'
  | 'PAGE_LIMIT_EXCEEDED'
  | 'PDF_ENCRYPTED'
  | 'PDF_CORRUPTED'
  | 'STORAGE_FULL'
  | 'EXPORT_FAILED'
  | 'INSUFFICIENT_PAGES';

export interface AppError {
  code: AppErrorCode;
  title: string;
  message: string;
  recoverableAction?: 'open_settings' | 'retry' | 'pick_again';
}

export interface ScannedPage {
  id: string;
  uri: string;
  pageNumber: number;
  width?: number;
  height?: number;
}

export interface PdfFileItem {
  id: string;
  uri: string;
  name: string;
  sizeBytes: number;
  pageCount: number;
}

export type ThumbnailStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PageThumbnail {
  pageIndex: number;
  pageNumber: number;
  thumbnailUri?: string;
  isMarkedForDelete: boolean;
  status: ThumbnailStatus;
}

export interface ExportResult {
  uri: string;
  defaultName: string;
  sanitizedName: string;
  pageCount: number;
  sizeBytes: number;
  source: SourceType;
}

export interface HistoryItem {
  id: string;
  fileName: string;
  fileUri: string;
  sourceType: SourceType;
  pageCount: number;
  sizeBytes: number;
  createdAt: string;
}

export interface HistoryItemWithStatus extends HistoryItem {
  fileExists: boolean;
}
