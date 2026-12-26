import { PDFDocument } from 'pdf-lib';
import { MAX_BYTES, MAX_PAGES } from '@/lib/constants';
import { createAppError, toAppError } from '@/lib/errors';
import { buildDefaultFileName } from '@/lib/filename';
import { normalizeFileUri, readFileBytes, writeTempPdf } from '@/services/fileService';
export { generatePageThumbnail } from '@/services/pdfThumbnailService';
import type { ExportResult, PdfFileItem } from '@/types/document';

const PDF_EXT_REGEX = /\.pdf$/i;

function isPngBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  );
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

function isEncryptedError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return msg.includes('encrypt') || msg.includes('password');
}

export async function inspectPdf(
  uri: string,
  name: string,
  sizeBytes: number
): Promise<PdfFileItem> {
  const normalizedUri = normalizeFileUri(uri);
  const trimmedName = (name || 'dokumen.pdf').trim();

  if (!PDF_EXT_REGEX.test(trimmedName) && !normalizedUri.toLowerCase().includes('.pdf')) {
    throw createAppError('FILE_NOT_PDF');
  }

  if (sizeBytes > MAX_BYTES) {
    throw createAppError('FILE_TOO_LARGE');
  }

  try {
    const bytes = await readFileBytes(normalizedUri);
    const actualSize = sizeBytes > 0 ? sizeBytes : bytes.byteLength;

    if (actualSize > MAX_BYTES) {
      throw createAppError('FILE_TOO_LARGE');
    }

    if (!hasPdfHeader(bytes)) {
      throw createAppError('PDF_CORRUPTED');
    }

    const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const pageCount = pdfDoc.getPageCount();

    if (pageCount <= 0) {
      throw createAppError('PDF_CORRUPTED');
    }

    if (pageCount > MAX_PAGES) {
      throw createAppError('PAGE_LIMIT_EXCEEDED');
    }

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      uri: normalizedUri,
      name: trimmedName,
      sizeBytes: actualSize,
      pageCount,
    };
  } catch (error) {
    if (isEncryptedError(error)) {
      throw createAppError('PDF_ENCRYPTED');
    }
    throw toAppError(error, 'PDF_CORRUPTED');
  }
}

export async function buildPdfFromImages(
  imageUris: string[],
  rawFileName: string = buildDefaultFileName('scan')
): Promise<ExportResult> {
  if (imageUris.length === 0) {
    throw createAppError('INSUFFICIENT_PAGES');
  }
  if (imageUris.length > MAX_PAGES) {
    throw createAppError('PAGE_LIMIT_EXCEEDED');
  }

  try {
    const pdfDoc = await PDFDocument.create();

    for (const uri of imageUris) {
      const bytes = await readFileBytes(uri);
      const image = isPngBytes(bytes)
        ? await pdfDoc.embedPng(bytes)
        : await pdfDoc.embedJpg(bytes);

      const page = pdfDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
    const { uri, sizeBytes, sanitizedName } = writeTempPdf(rawFileName, pdfBytes);

    return {
      uri,
      defaultName: rawFileName,
      sanitizedName,
      pageCount: imageUris.length,
      sizeBytes,
      source: 'scan',
    };
  } catch (error) {
    console.warn('[pdfService] Gagal menyusun PDF dari gambar:', error);
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function appendScannedImagesToPdf(
  existingPdf: { uri: string; name: string; pageCount: number },
  imageUris: string[],
  rawFileName: string = buildDefaultFileName('scan')
): Promise<ExportResult> {
  if (imageUris.length === 0) {
    throw createAppError('INSUFFICIENT_PAGES');
  }
  if (existingPdf.pageCount + imageUris.length > MAX_PAGES) {
    throw createAppError('PAGE_LIMIT_EXCEEDED');
  }

  try {
    const existingBytes = await readFileBytes(existingPdf.uri);
    const pdfDoc = await PDFDocument.load(existingBytes, { ignoreEncryption: false });
    if (pdfDoc.getPageCount() + imageUris.length > MAX_PAGES) {
      throw createAppError('PAGE_LIMIT_EXCEEDED');
    }

    for (const uri of imageUris) {
      const bytes = await readFileBytes(uri);
      const image = isPngBytes(bytes)
        ? await pdfDoc.embedPng(bytes)
        : await pdfDoc.embedJpg(bytes);

      const page = pdfDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
    const { uri, sizeBytes, sanitizedName } = writeTempPdf(rawFileName, pdfBytes);

    return {
      uri,
      defaultName: rawFileName,
      sanitizedName,
      pageCount: pdfDoc.getPageCount(),
      sizeBytes,
      source: 'scan',
    };
  } catch (error) {
    if (isEncryptedError(error)) {
      throw createAppError('PDF_ENCRYPTED');
    }
    console.warn('[pdfService] Gagal menambah halaman scan ke PDF:', error);
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function mergePdfs(
  items: PdfFileItem[],
  rawFileName: string = buildDefaultFileName('merge')
): Promise<ExportResult> {
  if (items.length < 2) {
    throw createAppError('INSUFFICIENT_PAGES', 'Pilih minimal 2 file PDF untuk digabungkan.');
  }

  const totalPages = items.reduce((sum, item) => sum + item.pageCount, 0);
  const totalBytes = items.reduce((sum, item) => sum + item.sizeBytes, 0);

  if (totalPages > MAX_PAGES) {
    throw createAppError('PAGE_LIMIT_EXCEEDED');
  }
  if (totalBytes > MAX_BYTES) {
    throw createAppError('FILE_TOO_LARGE');
  }

  try {
    const mergedDoc = await PDFDocument.create();

    for (const item of items) {
      const bytes = await readFileBytes(item.uri);
      const sourceDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const copiedPages = await mergedDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
      for (const page of copiedPages) {
        mergedDoc.addPage(page);
      }
    }

    const pdfBytes = await mergedDoc.save();
    const { uri, sizeBytes, sanitizedName } = writeTempPdf(rawFileName, pdfBytes);

    return {
      uri,
      defaultName: rawFileName,
      sanitizedName,
      pageCount: mergedDoc.getPageCount(),
      sizeBytes,
      source: 'merge',
    };
  } catch (error) {
    if (isEncryptedError(error)) {
      throw createAppError('PDF_ENCRYPTED');
    }
    console.warn('[pdfService] Gagal menggabungkan PDF:', error);
    throw toAppError(error, 'EXPORT_FAILED');
  }
}

export async function deletePdfPages(
  item: PdfFileItem,
  removedIndices: number[],
  rawFileName: string = buildDefaultFileName('delete')
): Promise<ExportResult> {
  const removedSet = new Set(removedIndices);
  const keptIndices: number[] = [];

  for (let i = 0; i < item.pageCount; i += 1) {
    if (!removedSet.has(i)) {
      keptIndices.push(i);
    }
  }

  if (keptIndices.length === 0) {
    throw createAppError('INSUFFICIENT_PAGES');
  }

  try {
    const bytes = await readFileBytes(item.uri);
    const sourceDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const outputDoc = await PDFDocument.create();
    const copiedPages = await outputDoc.copyPages(sourceDoc, keptIndices);

    for (const page of copiedPages) {
      outputDoc.addPage(page);
    }

    const pdfBytes = await outputDoc.save();
    const { uri, sizeBytes, sanitizedName } = writeTempPdf(rawFileName, pdfBytes);

    return {
      uri,
      defaultName: rawFileName,
      sanitizedName,
      pageCount: keptIndices.length,
      sizeBytes,
      source: 'delete',
    };
  } catch (error) {
    if (isEncryptedError(error)) {
      throw createAppError('PDF_ENCRYPTED');
    }
    console.warn('[pdfService] Gagal menghapus halaman PDF:', error);
    throw toAppError(error, 'EXPORT_FAILED');
  }
}
