import { createAppError } from '@/lib/errors';

export interface ThumbnailOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export async function generatePageThumbnail(
  _pdfUri: string,
  _pageIndex: number,
  _options: ThumbnailOptions = {}
): Promise<{ uri: string }> {
  throw createAppError(
    'PDF_CORRUPTED',
    'Pratinjau thumbnail PDF hanya berjalan di aplikasi Android (dev client / APK).'
  );
}
