import type { ValidationResult } from '../types';

export interface DuplicateStats {
  uniqueCount: number;
  duplicateEntries: number;
  duplicateGroups: number;
}

/**
 * Detects duplicate identifiers across a processed batch using their
 * normalised identifier (case-insensitive, trimmed, and LLPIN hyphen-agnostic).
 * Preserves every original entry in place and annotates occurrence lines.
 */
export function detectDuplicates(results: ValidationResult[]): {
  results: ValidationResult[];
  stats: DuplicateStats;
} {
  const occurrences = new Map<string, number[]>();

  for (const item of results) {
    const key = item.normalisedIdentifier;
    const list = occurrences.get(key);
    if (list) {
      list.push(item.lineNumber);
    } else {
      occurrences.set(key, [item.lineNumber]);
    }
  }

  let duplicateEntries = 0;
  let duplicateGroups = 0;

  for (const lines of occurrences.values()) {
    if (lines.length > 1) {
      duplicateGroups += 1;
      duplicateEntries += lines.length - 1;
    }
  }

  const annotated = results.map((item) => {
    const lines = occurrences.get(item.normalisedIdentifier) ?? [item.lineNumber];
    return {
      ...item,
      isDuplicate: lines.length > 1,
      duplicateCount: lines.length,
      duplicateLines: lines,
      firstOccurrenceLine: lines[0],
    };
  });

  return {
    results: annotated,
    stats: {
      uniqueCount: occurrences.size,
      duplicateEntries,
      duplicateGroups,
    },
  };
}
