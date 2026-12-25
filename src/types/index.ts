export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type ValidationStatus =
  | 'Valid format'
  | 'Unrecognised code'
  | 'Invalid format';

export type CheckSeverity = 'pass' | 'warning' | 'fail' | 'info';

export interface ComponentCheck {
  component: string;
  label: string;
  value: string;
  position: string;
  status: CheckSeverity;
  message: string;
}

export interface ParsedEntry {
  lineNumber: number;
  raw: string;
  trimmed: string;
  uppercased: string;
  normalised: string;
  detectedType: IdentifierType;
}

export interface IndustryLookupResult {
  code: string;
  division: string;
  description: string | null;
  classification: string | null;
  recognised: boolean;
  note?: string;
}

export interface DecodedCIN {
  listingCode: string;
  listingStatus: string;
  industryCode: string;
  industryDivision: string;
  industryDescription: string | null;
  industryClassification: string | null;
  industryNote?: string;
  stateCode: string;
  stateName: string | null;
  stateLegacy: boolean;
  stateNote?: string;
  incorporationYear: string;
  incorporationYearValid: boolean;
  companyTypeCode: string;
  companyTypeName: string | null;
  companyTypeCategory: string | null;
  companyTypeDescription: string | null;
  registrationNumber: string;
}

export interface DecodedLLPIN {
  prefix: string;
  registrationSegment: string;
  hasHyphen: boolean;
  formatted: string;
}

export interface ValidationIssue {
  component: string;
  code:
    | 'INVALID_LENGTH'
    | 'INVALID_LISTING_STATUS'
    | 'INVALID_INDUSTRY_CODE'
    | 'UNRECOGNISED_INDUSTRY_DIVISION'
    | 'INVALID_STATE_FORMAT'
    | 'UNRECOGNISED_STATE_CODE'
    | 'INVALID_YEAR_FORMAT'
    | 'YEAR_OUT_OF_RANGE'
    | 'INVALID_COMPANY_TYPE_FORMAT'
    | 'UNRECOGNISED_COMPANY_TYPE'
    | 'INVALID_REGISTRATION_NUMBER'
    | 'INVALID_LLPIN_LENGTH'
    | 'INVALID_LLPIN_PREFIX'
    | 'INVALID_LLPIN_SUFFIX'
    | 'INVALID_LLPIN_SEPARATOR'
    | 'INVALID_LLPIN_CHARS'
    | 'UNRECOGNISED_IDENTIFIER_FORMAT';
  severity: 'error' | 'warning';
  message: string;
}

export interface ValidationResult {
  id: string;
  lineNumber: number;
  originalInput: string;
  normalisedIdentifier: string;
  detectedType: IdentifierType;
  entityType: 'Company' | 'Limited Liability Partnership' | 'Unknown';
  status: ValidationStatus;
  mcaVerificationNote: 'Not MCA verified';
  listingStatus: string;
  state: string;
  incorporationYear: string;
  companyType: string;
  industryCode: string;
  industryDescription: string | null;
  industryClassification: string | null;
  registrationNumber: string;
  isDuplicate: boolean;
  duplicateCount: number;
  duplicateLines: number[];
  firstOccurrenceLine: number;
  errors: ValidationIssue[];
  checks: ComponentCheck[];
  decodedCIN?: DecodedCIN;
  decodedLLPIN?: DecodedLLPIN;
}

export interface BatchSummary {
  total: number;
  uniqueCount: number;
  duplicateEntries: number;
  duplicateGroups: number;
  valid: number;
  invalid: number;
  unrecognised: number;
  companies: number;
  llps: number;
  unknown: number;
}

export type FilterOption =
  | 'all'
  | 'valid'
  | 'invalid'
  | 'companies'
  | 'llps'
  | 'unrecognised';

export interface CINValidationConfig {
  minYear: number;
  maxYear: number;
}

export const DEFAULT_CIN_CONFIG: CINValidationConfig = {
  minYear: 1850,
  maxYear: new Date().getFullYear(),
};
