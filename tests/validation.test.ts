import { describe, expect, it } from 'vitest';
import { validateCIN } from '../src/utils/validateCIN';
import { validateLLPIN } from '../src/utils/validateLLPIN';
import { detectIdentifierType, parseInput } from '../src/utils/parseInput';
import { processIdentifiers, processIdentifiersAsync } from '../src/utils/processBatch';
import {
  generateCSVContent,
  generateTSVContent,
  getExportFilename,
} from '../src/utils/exportCSV';

describe('CIN validation engine', () => {
  it('validates and decodes a correct listed CIN (NIC-2004)', () => {
    const res = validateCIN('L17110MH1973PLC019786');
    expect(res.status).toBe('Valid format');
    expect(res.errors).toHaveLength(0);
    expect(res.decoded.listingStatus).toBe('Listed');
    expect(res.decoded.industryCode).toBe('17110');
    expect(res.decoded.industryClassification).toBe('NIC-2004 sub-class');
    expect(res.decoded.stateName).toBe('Maharashtra');
    expect(res.decoded.incorporationYear).toBe('1973');
    expect(res.decoded.companyTypeName).toBe('Public Limited Company');
    expect(res.decoded.registrationNumber).toBe('019786');
  });

  it('validates and decodes a correct unlisted CIN (NIC-2008)', () => {
    const res = validateCIN('U62013MH2023PTC411571');
    expect(res.status).toBe('Valid format');
    expect(res.errors).toHaveLength(0);
    expect(res.decoded.listingStatus).toBe('Unlisted');
    expect(res.decoded.industryClassification).toBe('NIC-2008 sub-class');
    expect(res.decoded.industryDescription).toContain('software support');
    expect(res.decoded.companyTypeName).toBe('Private Limited Company');
  });

  it('recognises legacy ROC Pune (PN) and Telangana (TG) codes with informational note', () => {
    const pune = validateCIN('U72900PN2016PTC166251');
    expect(pune.status).toBe('Valid format');
    expect(pune.decoded.stateName).toBe('Maharashtra (ROC Pune)');
    expect(pune.decoded.stateLegacy).toBe(true);

    const tg = validateCIN('U85110TG2018NPL123456');
    expect(tg.status).toBe('Valid format');
    expect(tg.decoded.stateName).toBe('Telangana');
    expect(tg.decoded.stateLegacy).toBe(true);
    expect(tg.decoded.companyTypeName).toContain('Section 8');
  });

  it('flags incorrect CIN length without stopping component checks', () => {
    const shortRes = validateCIN('L17110MH1973PLC01978');
    expect(shortRes.status).toBe('Invalid format');
    expect(shortRes.errors.some((e) => e.code === 'INVALID_LENGTH')).toBe(true);
    expect(shortRes.errors.some((e) => e.code === 'INVALID_REGISTRATION_NUMBER')).toBe(true);

    const longRes = validateCIN('L17110MH1973PLC0197860');
    expect(longRes.status).toBe('Invalid format');
    expect(longRes.errors.some((e) => e.code === 'INVALID_LENGTH')).toBe(true);
  });

  it('flags invalid listing status', () => {
    const res = validateCIN('X17110MH1973PLC019786');
    expect(res.status).toBe('Invalid format');
    expect(res.errors.some((e) => e.code === 'INVALID_LISTING_STATUS')).toBe(true);
  });

  it('flags non-numeric industry code and unrecognised NIC division', () => {
    const nonNumeric = validateCIN('U62A13MH2023PTC411571');
    expect(nonNumeric.status).toBe('Invalid format');
    expect(nonNumeric.errors.some((e) => e.code === 'INVALID_INDUSTRY_CODE')).toBe(true);

    const unknownDiv = validateCIN('U04000MH2023PTC411571');
    expect(unknownDiv.status).toBe('Unrecognised code');
    expect(unknownDiv.errors.some((e) => e.code === 'UNRECOGNISED_INDUSTRY_DIVISION')).toBe(true);
    expect(unknownDiv.decoded.industryDescription).toBeNull();
  });

  it('flags unknown state code as Unrecognised code when structure is valid', () => {
    const res = validateCIN('U62013XX2023PTC411571');
    expect(res.status).toBe('Unrecognised code');
    expect(res.errors.some((e) => e.code === 'UNRECOGNISED_STATE_CODE')).toBe(true);
    expect(res.decoded.stateName).toBeNull();
  });

  it('flags invalid and out-of-range incorporation years', () => {
    const nonDigit = validateCIN('U62013MH20A3PTC411571');
    expect(nonDigit.status).toBe('Invalid format');
    expect(nonDigit.errors.some((e) => e.code === 'INVALID_YEAR_FORMAT')).toBe(true);

    const future = validateCIN('U62013MH2099PTC411571');
    expect(future.status).toBe('Invalid format');
    expect(future.errors.some((e) => e.code === 'YEAR_OUT_OF_RANGE')).toBe(true);

    const customRange = validateCIN('U62013MH1940PTC411571', { minYear: 1956, maxYear: 2025 });
    expect(customRange.status).toBe('Invalid format');
    expect(customRange.errors.some((e) => e.code === 'YEAR_OUT_OF_RANGE')).toBe(true);
  });

  it('flags unknown company type code', () => {
    const res = validateCIN('U62013MH2023ZZZ411571');
    expect(res.status).toBe('Unrecognised code');
    expect(res.errors.some((e) => e.code === 'UNRECOGNISED_COMPANY_TYPE')).toBe(true);
  });

  it('flags invalid registration number', () => {
    const res = validateCIN('U62013MH2023PTC41157A');
    expect(res.status).toBe('Invalid format');
    expect(res.errors.some((e) => e.code === 'INVALID_REGISTRATION_NUMBER')).toBe(true);
  });

  it('reports every detectable problem on a severely malformed CIN simultaneously', () => {
    const res = validateCIN('X12AB3ZZ2099Q1C12345');
    expect(res.status).toBe('Invalid format');
    const codes = res.errors.map((e) => e.code);
    expect(codes).toContain('INVALID_LENGTH');
    expect(codes).toContain('INVALID_LISTING_STATUS');
    expect(codes).toContain('INVALID_INDUSTRY_CODE');
    expect(codes).toContain('UNRECOGNISED_STATE_CODE');
    expect(codes).toContain('YEAR_OUT_OF_RANGE');
    expect(codes).toContain('INVALID_COMPANY_TYPE_FORMAT');
    expect(codes).toContain('INVALID_REGISTRATION_NUMBER');
  });
});

describe('LLPIN validation engine', () => {
  it('validates correct LLPIN with hyphen', () => {
    const res = validateLLPIN('AAA-1234');
    expect(res.status).toBe('Valid format');
    expect(res.errors).toHaveLength(0);
    expect(res.decoded.prefix).toBe('AAA');
    expect(res.decoded.registrationSegment).toBe('1234');
    expect(res.decoded.hasHyphen).toBe(true);
    expect(res.normalised).toBe('AAA-1234');
  });

  it('validates correct LLPIN without hyphen and normalises to hyphenated form', () => {
    const res = validateLLPIN('AAB4567');
    expect(res.status).toBe('Valid format');
    expect(res.errors).toHaveLength(0);
    expect(res.decoded.prefix).toBe('AAB');
    expect(res.decoded.registrationSegment).toBe('4567');
    expect(res.decoded.hasHyphen).toBe(false);
    expect(res.normalised).toBe('AAB-4567');
  });

  it('rejects incorrect LLPIN lengths', () => {
    const shortRes = validateLLPIN('AAA-123');
    expect(shortRes.status).toBe('Invalid format');
    expect(shortRes.errors.some((e) => e.code === 'INVALID_LLPIN_LENGTH')).toBe(true);
    expect(shortRes.errors.some((e) => e.code === 'INVALID_LLPIN_SUFFIX')).toBe(true);

    const longRes = validateLLPIN('AAAA-1234');
    expect(longRes.status).toBe('Invalid format');
    expect(longRes.errors.some((e) => e.code === 'INVALID_LLPIN_LENGTH')).toBe(true);
    expect(longRes.errors.some((e) => e.code === 'INVALID_LLPIN_PREFIX')).toBe(true);
  });

  it('rejects invalid characters and misplaced separators in LLPIN', () => {
    const badChars = validateLLPIN('AA1-23@4');
    expect(badChars.status).toBe('Invalid format');
    expect(badChars.errors.some((e) => e.code === 'INVALID_LLPIN_CHARS')).toBe(true);
    expect(badChars.errors.some((e) => e.code === 'INVALID_LLPIN_PREFIX')).toBe(true);

    const misplaced = validateLLPIN('AA-A1234');
    expect(misplaced.status).toBe('Invalid format');
    expect(misplaced.errors.some((e) => e.code === 'INVALID_LLPIN_SEPARATOR')).toBe(true);
  });
});

describe('Input parsing, detection, duplicates, bulk & export', () => {
  it('handles lowercase identifiers, whitespace, and blank lines while preserving line numbers', () => {
    const raw = '\n  l17110mh1973plc019786  \n\n   aaa1234\t\n';
    const parsed = parseInput(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].lineNumber).toBe(2);
    expect(parsed[0].uppercased).toBe('L17110MH1973PLC019786');
    expect(parsed[0].detectedType).toBe('CIN');
    expect(parsed[1].lineNumber).toBe(4);
    expect(parsed[1].normalised).toBe('AAA-1234');
    expect(parsed[1].detectedType).toBe('LLPIN');
  });

  it('returns empty results for empty or whitespace-only input', () => {
    const res = processIdentifiers('   \n\t\n  ');
    expect(res.results).toHaveLength(0);
    expect(res.summary.total).toBe(0);
  });

  it('detects duplicate CINs and hyphen-equivalent LLPINs while preserving every occurrence', () => {
    const raw = [
      'L17110MH1973PLC019786',
      'AAA-1234',
      '  l17110mh1973plc019786 ',
      'aaa1234',
      'U62013MH2023PTC411571',
    ].join('\n');

    const { results, summary } = processIdentifiers(raw);
    expect(results).toHaveLength(5);
    expect(summary.total).toBe(5);
    expect(summary.uniqueCount).toBe(3);
    expect(summary.duplicateGroups).toBe(2);
    expect(summary.duplicateEntries).toBe(2);
    expect(results[1].isDuplicate).toBe(true);
    expect(results[1].duplicateLines).toEqual([2, 4]);
    expect(results[3].isDuplicate).toBe(true);
    expect(results[3].duplicateLines).toEqual([2, 4]);
    expect(results[4].isDuplicate).toBe(false);
  });

  it('automatically distinguishes mixed CIN, LLPIN, and unknown inputs', () => {
    expect(detectIdentifierType('L17110MH1973PLC019786')).toBe('CIN');
    expect(detectIdentifierType('AAA-1234')).toBe('LLPIN');
    expect(detectIdentifierType('AAA1234')).toBe('LLPIN');
    expect(detectIdentifierType('NOTVALID')).toBe('UNKNOWN');

    const { results, summary } = processIdentifiers(
      'L17110MH1973PLC019786\nAAA-1234\nXYZ\n'
    );
    expect(summary.companies).toBe(1);
    expect(summary.llps).toBe(1);
    expect(summary.unknown).toBe(1);
    expect(results[1].state).toBe('Not encoded in LLPIN');
    expect(results[1].incorporationYear).toBe('Not encoded in LLPIN');
    expect(results[1].listingStatus).toBe('Not encoded in LLPIN');
    expect(results[1].companyType).toBe('Not encoded in LLPIN');
  });

  it('processes 1,200 mixed identifiers accurately and preserves order', async () => {
    const lines: string[] = [];
    for (let i = 0; i < 600; i++) {
      const reg = String(i + 1).padStart(6, '0');
      lines.push(`U62013MH2023PTC${reg}`);
    }
    for (let i = 0; i < 600; i++) {
      const num = String(1000 + i).padStart(4, '0');
      lines.push(i % 2 === 0 ? `AAA-${num}` : `AAB${num}`);
    }

    let lastProgress = 0;
    const { results, summary } = await processIdentifiersAsync(lines.join('\n'), {
      chunkSize: 250,
      onProgress: (pct) => {
        lastProgress = pct;
      },
    });

    expect(lastProgress).toBe(100);
    expect(summary.total).toBe(1200);
    expect(summary.companies).toBe(600);
    expect(summary.llps).toBe(600);
    expect(summary.valid).toBe(1200);
    expect(summary.invalid).toBe(0);
    expect(results[0].lineNumber).toBe(1);
    expect(results[1199].lineNumber).toBe(1200);
  });

  it('exports valid CSV and TSV including all-invalid batches with formula neutralisation', () => {
    const { results } = processIdentifiers('=HYPERLINK("bad")\nX123\nAAA-1234');
    const csv = generateCSVContent(results);
    expect(csv).toContain('"Original Identifier"');
    expect(csv).toContain('"Normalised Identifier"');
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
    expect(csv).toContain('"Not encoded in LLPIN"');

    const tsv = generateTSVContent(results);
    const tsvLines = tsv.split('\n');
    expect(tsvLines).toHaveLength(4);
    expect(tsvLines[0].split('\t')).toContain('Duplicate Status');

    expect(getExportFilename(new Date(2026, 11, 24))).toBe(
      'filesure-cin-llpin-validation-2026-12-24.csv'
    );
  });
});
