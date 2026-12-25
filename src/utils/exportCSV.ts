import Papa from 'papaparse';
import type { ValidationResult } from '../types';

export const EXPORT_COLUMNS = [
  'Line Number',
  'Original Identifier',
  'Normalised Identifier',
  'Entity Type',
  'Validation Status',
  'MCA Verification',
  'Listing Status',
  'State',
  'Incorporation Year',
  'Company Type',
  'Industry Code',
  'Industry Description',
  'Registration Number',
  'Duplicate Status',
  'Error Messages',
] as const;

/**
 * Neutralises potential spreadsheet formula injection (=, +, -, @, tab, CR)
 * when opening exported CSV/TSV files in Excel or Google Sheets.
 */
function safeCell(value: string | number): string {
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function buildExportRows(results: ValidationResult[]): Record<string, string | number>[] {
  return results.map((item) => {
    const duplicateLabel = item.isDuplicate
      ? `Duplicate (${item.duplicateCount} occurrences; lines ${item.duplicateLines.join(', ')})`
      : 'Unique';

    const industryDesc =
      item.entityType === 'Limited Liability Partnership'
        ? 'Not encoded in LLPIN'
        : item.industryDescription
          ? item.industryClassification
            ? `${item.industryDescription} [${item.industryClassification}]`
            : item.industryDescription
          : '—';

    return {
      'Line Number': item.lineNumber,
      'Original Identifier': safeCell(item.originalInput),
      'Normalised Identifier': safeCell(item.normalisedIdentifier),
      'Entity Type': item.entityType,
      'Validation Status': item.status,
      'MCA Verification': item.mcaVerificationNote,
      'Listing Status': item.listingStatus,
      State: item.state,
      'Incorporation Year': item.incorporationYear,
      'Company Type': item.companyType,
      'Industry Code': item.industryCode,
      'Industry Description': safeCell(industryDesc),
      'Registration Number': item.registrationNumber,
      'Duplicate Status': duplicateLabel,
      'Error Messages': safeCell(item.errors.map((e) => e.message).join(' | ') || 'None'),
    };
  });
}

export function generateCSVContent(results: ValidationResult[]): string {
  const rows = buildExportRows(results);
  return Papa.unparse(rows, {
    columns: [...EXPORT_COLUMNS],
    quotes: true,
    newline: '\r\n',
  });
}

export function getExportFilename(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `filesure-cin-llpin-validation-${yyyy}-${mm}-${dd}.csv`;
}

export function downloadCSV(results: ValidationResult[]): string {
  const csv = generateCSVContent(results);
  const filename = getExportFilename();
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
}

function sanitiseTSVCell(value: string | number): string {
  return safeCell(value).replace(/[\t\r\n]+/g, ' ');
}

export function generateTSVContent(results: ValidationResult[]): string {
  const rows = buildExportRows(results);
  const header = EXPORT_COLUMNS.join('\t');
  const body = rows.map((row) =>
    EXPORT_COLUMNS.map((col) => sanitiseTSVCell(row[col] ?? '')).join('\t')
  );
  return [header, ...body].join('\n');
}

export async function copyResultsAsTSV(results: ValidationResult[]): Promise<boolean> {
  const tsv = generateTSVContent(results);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(tsv);
    return true;
  }

  // Fallback for older browsers / non-secure contexts
  const textarea = document.createElement('textarea');
  textarea.value = tsv;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const success = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!success) {
    throw new Error('Clipboard copy failed');
  }
  return true;
}
