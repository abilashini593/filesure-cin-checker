/**
 * Curated sample dataset demonstrating:
 * - Real-format listed & unlisted CINs (including legacy ROC/NIC variations)
 * - Valid LLPINs (hyphenated, compact, lowercase with whitespace)
 * - Duplicate LLPIN & CIN across differing case / hyphen formatting
 * - Unrecognised state & company type codes
 * - Multiple component-level validation errors
 */
export const SAMPLE_IDENTIFIERS = [
  'L17110MH1973PLC019786',
  'U62013MH2023PTC411571',
  'U72900KA2020PTC134567',
  'U72900PN2016PTC166251',
  'U85110TG2018NPL123456',
  'L74140DL2005GOI098765',
  'AAA-1234',
  '  aaa1234  ',
  'AAB-4567',
  'U62013XX2023ZZZ411571',
  'X12AB3MH2099Q1C12345',
  'AB1-234',
  'U62013MH2023PTC411571',
].join('\n');

export const SAMPLE_PLACEHOLDER = [
  'L17110MH1973PLC019786',
  'U72900KA2020PTC134567',
  'AAA-1234',
  'AAB4567',
].join('\n');
