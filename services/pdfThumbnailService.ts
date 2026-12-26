import PdfThumbnail from 'react-native-pdf-thumbnail';
import { createAppError } from '@/lib/errors';
import { normalizeFileUri } from '@/services/fileService';

export interface ThumbnailOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export async function generatePageThumbnail(
  pdfUri: string,
  pageIndex: number,
  options: ThumbnailOptions = {}
): Promise<{ uri: string }> {
  try {
    const result = await PdfThumbnail.generate(normalizeFileUri(pdfUri), pageIndex, {
      quality: options.quality ?? 65,
      maxWidth: options.maxWidth ?? 400,
      maxHeight: options.maxHeight ?? 560,
    });
    return { uri: result.uri };
  } catch (error) {
    console.warn(`[pdfThumbnailService] Gagal membuat thumbnail halaman ${pageIndex + 1}:`, error);
    throw createAppError('PDF_CORRUPTED');
  }
}
