import type { SourceType } from '@/types/document';

const ILLEGAL_CHARS_REGEX = /[\\/:*?"<>|]/g;
const PDF_EXT_REGEX = /\.pdf$/i;

const PREFIX_BY_SOURCE: Record<SourceType, string> = {
  scan: 'Scanin',
  merge: 'Gabung',
  delete: 'Halaman',
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function buildDefaultFileName(
  source: SourceType = 'scan',
  date: Date = new Date()
): string {
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `${PREFIX_BY_SOURCE[source]}_${stamp}_${time}`;
}

export function stripPdfExtension(rawName: string): string {
  return rawName.trim().replace(PDF_EXT_REGEX, '');
}

export function sanitizeBaseFileName(rawName: string): string {
  return stripPdfExtension(rawName)
    .replace(ILLEGAL_CHARS_REGEX, '_')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .slice(0, 80);
}

export function sanitizeFileName(
  rawName: string,
  fallbackBase: string = buildDefaultFileName()
): string {
  const cleaned = sanitizeBaseFileName(rawName);
  const safeBase = cleaned.length > 0 ? cleaned : sanitizeBaseFileName(fallbackBase) || 'Scanin_Dokumen';
  return `${safeBase}.pdf`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
