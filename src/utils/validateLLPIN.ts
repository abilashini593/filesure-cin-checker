import type {
  ComponentCheck,
  DecodedLLPIN,
  ValidationIssue,
  ValidationStatus,
} from '../types';

export interface LLPINValidationOutput {
  status: ValidationStatus;
  errors: ValidationIssue[];
  checks: ComponentCheck[];
  decoded: DecodedLLPIN;
  normalised: string;
}

/**
 * Validates an Indian LLPIN (Limited Liability Partnership Identification Number).
 * Supports both `AAA-1234` and `AAA1234` formats and reports every detectable defect.
 */
export function validateLLPIN(input: string): LLPINValidationOutput {
  const upper = input.trim().toUpperCase();
  const errors: ValidationIssue[] = [];
  const checks: ComponentCheck[] = [];

  // Check for unexpected characters (only uppercase ASCII letters, digits, and hyphen allowed)
  const unexpectedMatches = upper.match(/[^A-Z0-9-]/g);
  if (unexpectedMatches) {
    const uniqueBad = Array.from(new Set(unexpectedMatches)).join(' ');
    errors.push({
      component: 'Characters',
      code: 'INVALID_LLPIN_CHARS',
      severity: 'error',
      message: `LLPIN contains invalid character(s): "${uniqueBad}". Only letters A–Z, digits 0–9, and an optional hyphen are allowed.`,
    });
  }

  // Analyse hyphen placement
  const hyphenCount = (upper.match(/-/g) ?? []).length;
  const hasHyphen = hyphenCount === 1 && upper.indexOf('-') === 3;

  if (hyphenCount > 1) {
    errors.push({
      component: 'Separator',
      code: 'INVALID_LLPIN_SEPARATOR',
      severity: 'error',
      message: `LLPIN contains ${hyphenCount} hyphens; at most one optional hyphen is allowed after the 3rd letter (e.g., AAA-1234).`,
    });
  } else if (hyphenCount === 1 && upper.indexOf('-') !== 3) {
    errors.push({
      component: 'Separator',
      code: 'INVALID_LLPIN_SEPARATOR',
      severity: 'error',
      message: `Hyphen is misplaced at position ${upper.indexOf('-') + 1}. It must appear after the 3-letter prefix (AAA-1234).`,
    });
  }

  // Remove hyphens to inspect the alphanumeric core (or split on first hyphen if sensible)
  let prefix = '';
  let suffix = '';
  const core = upper.replace(/-/g, '');

  if (hyphenCount === 1) {
    const parts = upper.split('-');
    prefix = parts[0] ?? '';
    suffix = parts[1] ?? '';
  } else {
    prefix = upper.slice(0, 3);
    suffix = upper.slice(3);
  }

  // Total length check (excluding optional single valid hyphen, core must be 7 chars)
  const validLength =
    hyphenCount === 1 && upper.indexOf('-') === 3
      ? upper.length === 8
      : upper.length === 7 && hyphenCount === 0;

  if (!validLength) {
    const expected = hyphenCount > 0 ? '8 characters including hyphen (AAA-1234)' : '7 characters without hyphen (AAA1234) or 8 with hyphen (AAA-1234)';
    errors.push({
      component: 'Length',
      code: 'INVALID_LLPIN_LENGTH',
      severity: 'error',
      message: `LLPIN length is invalid (found ${upper.length} characters; expected ${expected}).`,
    });
    checks.push({
      component: 'length',
      label: 'Total Length',
      value: `${upper.length} chars`,
      position: '1–8',
      status: 'fail',
      message: `Expected 7 characters (AAA1234) or 8 with hyphen (AAA-1234); found ${upper.length}.`,
    });
  } else {
    checks.push({
      component: 'length',
      label: 'Total Length',
      value: `${upper.length} chars`,
      position: hasHyphen ? '1–8' : '1–7',
      status: 'pass',
      message: hasHyphen
        ? 'Valid 8-character hyphenated LLPIN format (AAA-1234).'
        : 'Valid 7-character compact LLPIN format (AAA1234).',
    });
  }

  // Prefix check: exactly 3 alphabetic characters
  const prefixIsValid = /^[A-Z]{3}$/.test(prefix);
  if (!prefixIsValid) {
    errors.push({
      component: 'Prefix',
      code: 'INVALID_LLPIN_PREFIX',
      severity: 'error',
      message: `LLPIN prefix "${prefix || '(empty)'}" must contain exactly 3 alphabetic characters (A–Z).`,
    });
    checks.push({
      component: 'prefix',
      label: 'Alphabetic Prefix',
      value: prefix || '—',
      position: '1–3',
      status: 'fail',
      message: 'Must be exactly 3 alphabetic characters (A–Z).',
    });
  } else {
    checks.push({
      component: 'prefix',
      label: 'Alphabetic Prefix',
      value: prefix,
      position: '1–3',
      status: 'pass',
      message: 'Valid 3-letter MCA LLPIN prefix.',
    });
  }

  // Separator check
  if (hyphenCount === 0) {
    checks.push({
      component: 'separator',
      label: 'Hyphen Separator',
      value: 'Omitted',
      position: 'optional',
      status: 'pass',
      message: 'Optional hyphen omitted (normalised as AAA-1234 for duplicate checks).',
    });
  } else if (hasHyphen) {
    checks.push({
      component: 'separator',
      label: 'Hyphen Separator',
      value: '-',
      position: '4',
      status: 'pass',
      message: 'Optional hyphen correctly placed after the 3-letter prefix.',
    });
  } else {
    checks.push({
      component: 'separator',
      label: 'Hyphen Separator',
      value: `${hyphenCount} found`,
      position: '4 (expected)',
      status: 'fail',
      message: 'Hyphen is misplaced or duplicated. Use AAA-1234 or AAA1234.',
    });
  }

  // Numeric suffix check: exactly 4 numeric digits
  const suffixIsValid = /^[0-9]{4}$/.test(suffix);
  if (!suffixIsValid) {
    errors.push({
      component: 'Registration segment',
      code: 'INVALID_LLPIN_SUFFIX',
      severity: 'error',
      message: `LLPIN registration segment "${suffix || '(empty)'}" must contain exactly 4 numeric digits (0–9).`,
    });
    checks.push({
      component: 'suffix',
      label: 'Registration Segment',
      value: suffix || '—',
      position: hasHyphen ? '5–8' : '4–7',
      status: 'fail',
      message: 'Must be exactly 4 numeric digits (0–9).',
    });
  } else {
    checks.push({
      component: 'suffix',
      label: 'Registration Segment',
      value: suffix,
      position: hasHyphen ? '5–8' : '4–7',
      status: 'pass',
      message: 'Valid 4-digit sequential registration number.',
    });
  }

  // Non-encoded information note
  checks.push({
    component: 'note',
    label: 'Encoded Metadata',
    value: 'Not encoded in LLPIN',
    position: '—',
    status: 'info',
    message:
      'Unlike CIN, an LLPIN does not encode listing status, state, incorporation year, industry code, or company type.',
  });

  const normalised =
    /^[A-Z]{3}[0-9]{4}$/.test(core) && hyphenCount <= 1
      ? `${core.slice(0, 3)}-${core.slice(3)}`
      : upper;

  const status: ValidationStatus = errors.length > 0 ? 'Invalid format' : 'Valid format';

  return {
    status,
    errors,
    checks,
    decoded: {
      prefix,
      registrationSegment: suffix,
      hasHyphen,
      formatted: normalised,
    },
    normalised,
  };
}
