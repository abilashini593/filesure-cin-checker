import {
  DEFAULT_CIN_CONFIG,
  type BatchSummary,
  type CINValidationConfig,
  type ValidationResult,
} from '../types';
import { parseInput } from './parseInput';
import { validateCIN } from './validateCIN';
import { validateLLPIN } from './validateLLPIN';
import { detectDuplicates } from './detectDuplicates';

const NOT_ENCODED = 'Not encoded in LLPIN';

/**
 * Computes summary counts strictly over the full processed dataset.
 */
export function computeSummary(
  results: ValidationResult[],
  uniqueCount: number,
  duplicateEntries: number,
  duplicateGroups: number
): BatchSummary {
  let valid = 0;
  let invalid = 0;
  let unrecognised = 0;
  let companies = 0;
  let llps = 0;
  let unknown = 0;

  for (const item of results) {
    if (item.status === 'Valid format') valid += 1;
    else if (item.status === 'Invalid format') invalid += 1;
    else unrecognised += 1;

    if (item.entityType === 'Company') companies += 1;
    else if (item.entityType === 'Limited Liability Partnership') llps += 1;
    else unknown += 1;
  }

  return {
    total: results.length,
    uniqueCount,
    duplicateEntries,
    duplicateGroups,
    valid,
    invalid,
    unrecognised,
    companies,
    llps,
    unknown,
  };
}

function validateSingleEntry(
  entry: ReturnType<typeof parseInput>[number],
  index: number,
  config: CINValidationConfig
): ValidationResult {
  const base = {
    id: `${entry.lineNumber}-${index}-${entry.normalised}`,
    lineNumber: entry.lineNumber,
    originalInput: entry.trimmed,
    normalisedIdentifier: entry.normalised,
    detectedType: entry.detectedType,
    mcaVerificationNote: 'Not MCA verified' as const,
    isDuplicate: false,
    duplicateCount: 1,
    duplicateLines: [entry.lineNumber],
    firstOccurrenceLine: entry.lineNumber,
  };

  if (entry.detectedType === 'CIN') {
    const res = validateCIN(entry.uppercased, config);
    const { decoded } = res;
    return {
      ...base,
      entityType: 'Company',
      status: res.status,
      listingStatus: decoded.listingStatus,
      state: decoded.stateName
        ? `${decoded.stateName} (${decoded.stateCode})`
        : decoded.stateCode || '—',
      incorporationYear: decoded.incorporationYear || '—',
      companyType: decoded.companyTypeName
        ? `${decoded.companyTypeName} (${decoded.companyTypeCode})`
        : decoded.companyTypeCode || '—',
      industryCode: decoded.industryCode || '—',
      industryDescription: decoded.industryDescription,
      industryClassification: decoded.industryClassification,
      registrationNumber: decoded.registrationNumber || '—',
      errors: res.errors,
      checks: res.checks,
      decodedCIN: decoded,
    };
  }

  if (entry.detectedType === 'LLPIN') {
    const res = validateLLPIN(entry.uppercased);
    return {
      ...base,
      normalisedIdentifier: res.normalised,
      entityType: 'Limited Liability Partnership',
      status: res.status,
      listingStatus: NOT_ENCODED,
      state: NOT_ENCODED,
      incorporationYear: NOT_ENCODED,
      companyType: NOT_ENCODED,
      industryCode: NOT_ENCODED,
      industryDescription: null,
      industryClassification: null,
      registrationNumber: res.decoded.registrationSegment || '—',
      errors: res.errors,
      checks: res.checks,
      decodedLLPIN: res.decoded,
    };
  }

  return {
    ...base,
    entityType: 'Unknown',
    status: 'Invalid format',
    listingStatus: '—',
    state: '—',
    incorporationYear: '—',
    companyType: '—',
    industryCode: '—',
    industryDescription: null,
    industryClassification: null,
    registrationNumber: '—',
    errors: [
      {
        component: 'Format',
        code: 'UNRECOGNISED_IDENTIFIER_FORMAT',
        severity: 'error',
        message:
          'Does not match a 21-character CIN (e.g., L17110MH1973PLC019786) or a 7/8-character LLPIN (e.g., AAA-1234 or AAA1234).',
      },
    ],
    checks: [
      {
        component: 'format',
        label: 'Identifier Detection',
        value: `${entry.uppercased.length} chars`,
        position: '—',
        status: 'fail',
        message:
          'Expected a 21-character CIN or a 7/8-character LLPIN (AAA-1234 or AAA1234).',
      },
    ],
  };
}

/**
 * Synchronous bulk validation processor (ideal for unit tests and small–medium lists).
 */
export function processIdentifiers(
  rawText: string,
  config: CINValidationConfig = DEFAULT_CIN_CONFIG
): { results: ValidationResult[]; summary: BatchSummary } {
  const entries = parseInput(rawText);
  const rawResults = entries.map((entry, idx) =>
    validateSingleEntry(entry, idx, config)
  );
  const { results, stats } = detectDuplicates(rawResults);
  const summary = computeSummary(
    results,
    stats.uniqueCount,
    stats.duplicateEntries,
    stats.duplicateGroups
  );

  return { results, summary };
}

/**
 * Chunked asynchronous processor that yields to the event loop on large batches
 * (1,000+ identifiers) so the UI stays responsive and can show progress feedback.
 */
export async function processIdentifiersAsync(
  rawText: string,
  options: {
    config?: CINValidationConfig;
    chunkSize?: number;
    onProgress?: (percent: number, processed: number, total: number) => void;
  } = {}
): Promise<{ results: ValidationResult[]; summary: BatchSummary }> {
  const config = options.config ?? DEFAULT_CIN_CONFIG;
  const chunkSize = options.chunkSize ?? 250;
  const entries = parseInput(rawText);
  const total = entries.length;

  if (total === 0) {
    return {
      results: [],
      summary: computeSummary([], 0, 0, 0),
    };
  }

  const rawResults: ValidationResult[] = new Array(total);

  for (let start = 0; start < total; start += chunkSize) {
    const end = Math.min(start + chunkSize, total);
    for (let i = start; i < end; i++) {
      rawResults[i] = validateSingleEntry(entries[i], i, config);
    }
    options.onProgress?.(Math.round((end / total) * 100), end, total);

    // Yield briefly between chunks on multi-chunk batches
    if (end < total) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  const { results, stats } = detectDuplicates(rawResults);
  const summary = computeSummary(
    results,
    stats.uniqueCount,
    stats.duplicateEntries,
    stats.duplicateGroups
  );

  return { results, summary };
}
