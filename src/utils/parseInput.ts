import type { IdentifierType, ParsedEntry } from '../types';

/**
 * Normalises an LLPIN into the canonical AAA-1234 form when it resembles
 * an LLPIN with or without a hyphen separator.
 */
export function normaliseLLPIN(value: string): string {
  const upper = value.trim().toUpperCase();
  const compact = upper.replace(/[-\s_]/g, '');
  if (/^[A-Z]{3}[0-9]{4}$/.test(compact)) {
    return `${compact.slice(0, 3)}-${compact.slice(3)}`;
  }
  return upper;
}

/**
 * Automatically identifies whether an input token is intended to be a
 * CIN, an LLPIN, or an unknown/unsupported identifier.
 *
 * Heuristics prioritise giving targeted, component-level feedback for
 * slightly malformed inputs (e.g., 20-char CIN or 6-char LLPIN).
 */
export function detectIdentifierType(input: string): IdentifierType {
  const upper = input.trim().toUpperCase();
  if (!upper) return 'UNKNOWN';

  // Exact structural matches first
  if (/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(upper)) {
    return 'CIN';
  }
  if (/^[A-Z]{3}-?[0-9]{4}$/.test(upper)) {
    return 'LLPIN';
  }

  // Probable CIN: long tokens (15+ chars) or tokens with a clear 21-char shape
  const stripped = upper.replace(/[\s-]/g, '');
  if (stripped.length >= 15 || (upper.length >= 12 && /^[A-Z][0-9]{4,6}/.test(upper))) {
    return 'CIN';
  }

  // Probable LLPIN: short tokens (5–10 chars) matching common LLPIN shapes or typos
  // Require at least one digit so plain words like "NOTVALID" stay UNKNOWN.
  const hasDigit = /[0-9]/.test(upper);
  if (
    hasDigit &&
    upper.length >= 5 &&
    upper.length <= 10 &&
    (/^[A-Z]{2,4}[-_\s]?[0-9]{2,6}$/.test(upper) ||
      /^[A-Z0-9]{2,4}[-_\s][A-Z0-9@#$%!&*]{2,6}$/.test(upper))
  ) {
    return 'LLPIN';
  }

  return 'UNKNOWN';
}

/**
 * Splits raw multiline text into structured entries while preserving
 * original line numbers, trimming surrounding whitespace, uppercasing,
 * and ignoring blank lines.
 */
export function parseInput(rawText: string): ParsedEntry[] {
  if (!rawText) return [];

  const lines = rawText.split(/\r\n|\r|\n/);
  const entries: ParsedEntry[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const uppercased = trimmed.toUpperCase();
    const detectedType = detectIdentifierType(uppercased);
    const normalised =
      detectedType === 'LLPIN' ? normaliseLLPIN(uppercased) : uppercased;

    entries.push({
      lineNumber: i + 1,
      raw,
      trimmed,
      uppercased,
      normalised,
      detectedType,
    });
  }

  return entries;
}

/**
 * Lightweight count of non-blank lines for live input feedback.
 */
export function countInputLines(rawText: string): number {
  if (!rawText || !rawText.trim()) return 0;
  return rawText.split(/\r\n|\r|\n/).reduce((count, line) => {
    return line.trim().length > 0 ? count + 1 : count;
  }, 0);
}
