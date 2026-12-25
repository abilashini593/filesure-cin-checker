import {
  DEFAULT_CIN_CONFIG,
  type CINValidationConfig,
  type ComponentCheck,
  type ValidationIssue,
  type ValidationStatus,
} from '../types';
import {
  decodeCIN,
  lookupCompanyType,
  lookupIndustryCode,
  lookupState,
} from './decodeCIN';

export interface CINValidationOutput {
  status: ValidationStatus;
  errors: ValidationIssue[];
  checks: ComponentCheck[];
  decoded: ReturnType<typeof decodeCIN>;
}

/**
 * Validates all six components of an Indian CIN independently without
 * short-circuiting after the first error.
 */
export function validateCIN(
  input: string,
  config: CINValidationConfig = DEFAULT_CIN_CONFIG
): CINValidationOutput {
  const upper = input.trim().toUpperCase();
  const errors: ValidationIssue[] = [];
  const checks: ComponentCheck[] = [];

  // 1. Total length check (must be exactly 21 characters)
  if (upper.length !== 21) {
    const diff = upper.length < 21 ? `${21 - upper.length} short` : `${upper.length - 21} extra`;
    errors.push({
      component: 'Length',
      code: 'INVALID_LENGTH',
      severity: 'error',
      message: `CIN must be exactly 21 characters (found ${upper.length}; ${diff}).`,
    });
    checks.push({
      component: 'length',
      label: 'Total Length',
      value: `${upper.length} chars`,
      position: '1–21',
      status: 'fail',
      message: `Expected 21 characters, found ${upper.length} (${diff}).`,
    });
  } else {
    checks.push({
      component: 'length',
      label: 'Total Length',
      value: '21 chars',
      position: '1–21',
      status: 'pass',
      message: 'Matches required 21-character CIN length.',
    });
  }

  // Extract positional segments even if length is off so users still get rich feedback
  const listingCode = upper.slice(0, 1);
  const industryCode = upper.slice(1, 6);
  const stateCode = upper.slice(6, 8);
  const yearStr = upper.slice(8, 12);
  const companyTypeCode = upper.slice(12, 15);
  const registrationNumber = upper.slice(15, 21);

  // 2. Listing status (position 1): L or U
  if (listingCode === 'L' || listingCode === 'U') {
    checks.push({
      component: 'listing',
      label: 'Listing Status',
      value: listingCode,
      position: '1',
      status: 'pass',
      message:
        listingCode === 'L'
          ? 'Listed company (code L).'
          : 'Unlisted company (code U).',
    });
  } else {
    errors.push({
      component: 'Listing status',
      code: 'INVALID_LISTING_STATUS',
      severity: 'error',
      message: `Invalid listing status "${listingCode || '(empty)'}" — must be L (Listed) or U (Unlisted).`,
    });
    checks.push({
      component: 'listing',
      label: 'Listing Status',
      value: listingCode || '—',
      position: '1',
      status: 'fail',
      message: 'Must be L (Listed) or U (Unlisted).',
    });
  }

  // 3. Incorporation year (positions 9–12) — parsed before industry lookup for NIC revision selection
  let yearValid = false;
  let parsedYear: number | null = null;
  if (!/^[0-9]{4}$/.test(yearStr)) {
    errors.push({
      component: 'Incorporation year',
      code: 'INVALID_YEAR_FORMAT',
      severity: 'error',
      message: `Invalid incorporation year "${yearStr || '(empty)'}" — must be 4 numeric digits (YYYY).`,
    });
    checks.push({
      component: 'year',
      label: 'Incorporation Year',
      value: yearStr || '—',
      position: '9–12',
      status: 'fail',
      message: 'Must contain exactly 4 numeric digits (YYYY).',
    });
  } else {
    parsedYear = parseInt(yearStr, 10);
    if (parsedYear < config.minYear || parsedYear > config.maxYear) {
      errors.push({
        component: 'Incorporation year',
        code: 'YEAR_OUT_OF_RANGE',
        severity: 'error',
        message: `Incorporation year ${parsedYear} is outside the configured valid range (${config.minYear}–${config.maxYear}).`,
      });
      checks.push({
        component: 'year',
        label: 'Incorporation Year',
        value: yearStr,
        position: '9–12',
        status: 'fail',
        message: `Year ${parsedYear} is outside valid range ${config.minYear}–${config.maxYear}.`,
      });
    } else {
      yearValid = true;
      checks.push({
        component: 'year',
        label: 'Incorporation Year',
        value: yearStr,
        position: '9–12',
        status: 'pass',
        message: `Valid incorporation year within ${config.minYear}–${config.maxYear}.`,
      });
    }
  }

  // 4. Industry code (positions 2–6): 5 numeric digits + NIC division lookup
  if (!/^[0-9]{5}$/.test(industryCode)) {
    errors.push({
      component: 'Industry code',
      code: 'INVALID_INDUSTRY_CODE',
      severity: 'error',
      message: `Industry code "${industryCode || '(empty)'}" must contain exactly 5 numeric digits.`,
    });
    checks.push({
      component: 'industry',
      label: 'Industry Code (NIC)',
      value: industryCode || '—',
      position: '2–6',
      status: 'fail',
      message: 'Must contain exactly 5 numeric digits.',
    });
  } else {
    const industry = lookupIndustryCode(industryCode, parsedYear);
    if (industry.recognised) {
      checks.push({
        component: 'industry',
        label: 'Industry Code (NIC)',
        value: industryCode,
        position: '2–6',
        status: 'pass',
        message: industry.note
          ? `${industry.description} (${industry.classification}). ${industry.note}`
          : `${industry.description} (${industry.classification}).`,
      });
    } else {
      errors.push({
        component: 'Industry code',
        code: 'UNRECOGNISED_INDUSTRY_DIVISION',
        severity: 'warning',
        message: `Unrecognised NIC industry division "${industry.division}" in code ${industryCode}.`,
      });
      checks.push({
        component: 'industry',
        label: 'Industry Code (NIC)',
        value: industryCode,
        position: '2–6',
        status: 'warning',
        message: industry.note ?? `Division ${industry.division} is not recognised in NIC-2004/NIC-2008.`,
      });
    }
  }

  // 5. State code (positions 7–8): 2 letters + state dictionary lookup
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push({
      component: 'State code',
      code: 'INVALID_STATE_FORMAT',
      severity: 'error',
      message: `State code "${stateCode || '(empty)'}" must contain exactly 2 alphabetic characters.`,
    });
    checks.push({
      component: 'state',
      label: 'State / UT Code',
      value: stateCode || '—',
      position: '7–8',
      status: 'fail',
      message: 'Must contain exactly 2 alphabetic characters (e.g., MH, KA, DL).',
    });
  } else {
    const state = lookupState(stateCode);
    if (state) {
      checks.push({
        component: 'state',
        label: 'State / UT Code',
        value: stateCode,
        position: '7–8',
        status: state.legacy ? 'warning' : 'pass',
        message: state.legacy
          ? `${state.name}. ${state.note ?? 'Legacy MCA state code.'}`
          : `${state.name} (${state.type}).`,
      });
    } else {
      errors.push({
        component: 'State code',
        code: 'UNRECOGNISED_STATE_CODE',
        severity: 'warning',
        message: `Unrecognised state code "${stateCode}". Not found in MCA state/UT reference list.`,
      });
      checks.push({
        component: 'state',
        label: 'State / UT Code',
        value: stateCode,
        position: '7–8',
        status: 'warning',
        message: `Code "${stateCode}" is not in the recognised MCA state/UT dictionary.`,
      });
    }
  }

  // 6. Company type (positions 13–15): 3 letters + classification lookup
  if (!/^[A-Z]{3}$/.test(companyTypeCode)) {
    errors.push({
      component: 'Company type',
      code: 'INVALID_COMPANY_TYPE_FORMAT',
      severity: 'error',
      message: `Company type code "${companyTypeCode || '(empty)'}" must contain exactly 3 alphabetic characters.`,
    });
    checks.push({
      component: 'companyType',
      label: 'Company Type',
      value: companyTypeCode || '—',
      position: '13–15',
      status: 'fail',
      message: 'Must contain exactly 3 alphabetic characters (e.g., PLC, PTC, OPC).',
    });
  } else {
    const companyType = lookupCompanyType(companyTypeCode);
    if (companyType) {
      checks.push({
        component: 'companyType',
        label: 'Company Type',
        value: companyTypeCode,
        position: '13–15',
        status: 'pass',
        message: `${companyType.name} — ${companyType.description}`,
      });
    } else {
      errors.push({
        component: 'Company type',
        code: 'UNRECOGNISED_COMPANY_TYPE',
        severity: 'warning',
        message: `Unrecognised company type code "${companyTypeCode}". Not found in MCA classification reference list.`,
      });
      checks.push({
        component: 'companyType',
        label: 'Company Type',
        value: companyTypeCode,
        position: '13–15',
        status: 'warning',
        message: `Code "${companyTypeCode}" is not in the recognised MCA company classification list.`,
      });
    }
  }

  // 7. Registration number (positions 16–21): 6 numeric digits
  if (!/^[0-9]{6}$/.test(registrationNumber)) {
    errors.push({
      component: 'Registration number',
      code: 'INVALID_REGISTRATION_NUMBER',
      severity: 'error',
      message: `Registration number "${registrationNumber || '(empty)'}" must contain exactly 6 numeric digits.`,
    });
    checks.push({
      component: 'registration',
      label: 'Registration Number',
      value: registrationNumber || '—',
      position: '16–21',
      status: 'fail',
      message: 'Must contain exactly 6 numeric digits assigned by the ROC.',
    });
  } else {
    checks.push({
      component: 'registration',
      label: 'Registration Number',
      value: registrationNumber,
      position: '16–21',
      status: 'pass',
      message: 'Valid 6-digit sequential ROC registration number format.',
    });
  }

  const hasStructuralError = errors.some((e) => e.severity === 'error');
  const hasUnrecognisedCode = errors.some((e) => e.severity === 'warning');

  const status: ValidationStatus = hasStructuralError
    ? 'Invalid format'
    : hasUnrecognisedCode
      ? 'Unrecognised code'
      : 'Valid format';

  const decoded = decodeCIN(upper, yearValid);

  return {
    status,
    errors,
    checks,
    decoded,
  };
}
