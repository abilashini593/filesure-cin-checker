import statesData from '../data/states.json';
import companyTypesData from '../data/companyTypes.json';
import industryCodesData from '../data/industryCodes.json';
import type { DecodedCIN, IndustryLookupResult } from '../types';

export interface StateInfo {
  name: string;
  type: string;
  legacy: boolean;
  note?: string;
}

export interface CompanyTypeInfo {
  name: string;
  category: string;
  description: string;
}

interface SubclassInfo {
  version: string;
  description: string;
}

const STATES = statesData as Record<string, StateInfo>;
const COMPANY_TYPES = companyTypesData as Record<string, CompanyTypeInfo>;
const DIVISIONS_2004 = industryCodesData.divisions2004 as Record<string, string>;
const DIVISIONS_2008 = industryCodesData.divisions2008 as Record<string, string>;
const EXACT_SUBCLASSES = industryCodesData.exactSubclasses as Record<string, SubclassInfo>;

export function lookupState(code: string): StateInfo | null {
  return STATES[code.toUpperCase()] ?? null;
}

export function lookupCompanyType(code: string): CompanyTypeInfo | null {
  return COMPANY_TYPES[code.toUpperCase()] ?? null;
}

/**
 * Resolves a 5-digit numeric NIC industry code without inventing descriptions.
 * Uses exact 5-digit descriptions only when verified, and falls back to the
 * 2-digit NIC division description labelled with its revision (NIC-2004 vs NIC-2008).
 */
export function lookupIndustryCode(
  code: string,
  incorporationYear?: number | null
): IndustryLookupResult {
  if (!/^[0-9]{5}$/.test(code)) {
    return {
      code,
      division: code.slice(0, 2),
      description: null,
      classification: null,
      recognised: false,
    };
  }

  const division = code.slice(0, 2);
  const exact = EXACT_SUBCLASSES[code];
  const div2004 = DIVISIONS_2004[division] ?? null;
  const div2008 = DIVISIONS_2008[division] ?? null;

  // If we have a verified 5-digit subclass match, return it directly with context.
  if (exact) {
    let note: string | undefined;
    if (
      incorporationYear &&
      incorporationYear >= 2008 &&
      exact.version === 'NIC-2004' &&
      div2008 &&
      div2008 !== div2004
    ) {
      note = `Matched verified ${exact.version} sub-class. Under NIC-2008, Division ${division} is "${div2008}".`;
    }
    return {
      code,
      division,
      description: exact.description,
      classification: `${exact.version} sub-class`,
      recognised: true,
      note,
    };
  }

  // Pre-2008 incorporations strictly used older NIC revisions (NIC-2004 division alignment)
  if (incorporationYear && incorporationYear < 2008) {
    if (div2004) {
      return {
        code,
        division,
        description: `Division ${division}: ${div2004}`,
        classification: 'NIC-2004',
        recognised: true,
        note: 'Division-level description only (5-digit sub-class not in local dictionary).',
      };
    }
    if (div2008) {
      return {
        code,
        division,
        description: `Division ${division}: ${div2008}`,
        classification: 'NIC-2008',
        recognised: true,
        note: 'Not present in NIC-2004 division list; showing NIC-2008 division for reference.',
      };
    }
  }

  // Transition window (2008–2019): MCA retained NIC-2004 for many CINs during migration
  if (incorporationYear && incorporationYear >= 2008 && incorporationYear <= 2019) {
    if (div2004 && div2008) {
      if (div2004.toLowerCase() === div2008.toLowerCase()) {
        return {
          code,
          division,
          description: `Division ${division}: ${div2008}`,
          classification: 'NIC-2004 / NIC-2008',
          recognised: true,
          note: 'Division-level description only (5-digit sub-class not in local dictionary).',
        };
      }
      return {
        code,
        division,
        description: `Division ${division}: ${div2008} (NIC-2008) | ${div2004} (NIC-2004)`,
        classification: 'NIC-2004 / NIC-2008',
        recognised: true,
        note: 'Incorporation year falls in the NIC transition period; both revision labels are shown because CIN codes are not retroactively updated.',
      };
    }
    if (div2008 || div2004) {
      const version = div2008 ? 'NIC-2008' : 'NIC-2004';
      const desc = div2008 ?? div2004!;
      return {
        code,
        division,
        description: `Division ${division}: ${desc}`,
        classification: version,
        recognised: true,
        note: 'Division-level description only (5-digit sub-class not in local dictionary).',
      };
    }
  }

  // Modern era (2020+) or missing year: prefer NIC-2008, fall back to NIC-2004
  if (div2008) {
    return {
      code,
      division,
      description: `Division ${division}: ${div2008}`,
      classification: 'NIC-2008',
      recognised: true,
      note: 'Division-level description only (5-digit sub-class not in local dictionary).',
    };
  }

  if (div2004) {
    return {
      code,
      division,
      description: `Division ${division}: ${div2004}`,
      classification: 'NIC-2004',
      recognised: true,
      note: 'Matched legacy NIC-2004 division (not active as a division in NIC-2008).',
    };
  }

  return {
    code,
    division,
    description: null,
    classification: null,
    recognised: false,
    note: `Division ${division} is not recognised in the NIC-2004 or NIC-2008 reference tables.`,
  };
}

export function decodeCIN(cin: string, yearValid = true): DecodedCIN {
  const upper = cin.trim().toUpperCase();
  const listingCode = upper.slice(0, 1);
  const industryCode = upper.slice(1, 6);
  const stateCode = upper.slice(6, 8);
  const incorporationYear = upper.slice(8, 12);
  const companyTypeCode = upper.slice(12, 15);
  const registrationNumber = upper.slice(15, 21);

  const listingStatus =
    listingCode === 'L'
      ? 'Listed'
      : listingCode === 'U'
        ? 'Unlisted'
        : listingCode
          ? `Unknown (${listingCode})`
          : 'Missing';

  const parsedYear = /^[0-9]{4}$/.test(incorporationYear)
    ? parseInt(incorporationYear, 10)
    : null;

  const industry = lookupIndustryCode(industryCode, parsedYear);
  const state = /^[A-Z]{2}$/.test(stateCode) ? lookupState(stateCode) : null;
  const companyType = /^[A-Z]{3}$/.test(companyTypeCode)
    ? lookupCompanyType(companyTypeCode)
    : null;

  return {
    listingCode,
    listingStatus,
    industryCode,
    industryDivision: industry.division,
    industryDescription: industry.description,
    industryClassification: industry.classification,
    industryNote: industry.note,
    stateCode,
    stateName: state?.name ?? null,
    stateLegacy: state?.legacy ?? false,
    stateNote: state?.note,
    incorporationYear,
    incorporationYearValid: yearValid,
    companyTypeCode,
    companyTypeName: companyType?.name ?? null,
    companyTypeCategory: companyType?.category ?? null,
    companyTypeDescription: companyType?.description ?? null,
    registrationNumber,
  };
}

export function getReferenceCounts() {
  return {
    states: Object.keys(STATES).length,
    companyTypes: Object.keys(COMPANY_TYPES).length,
    divisions2004: Object.keys(DIVISIONS_2004).length,
    divisions2008: Object.keys(DIVISIONS_2008).length,
    exactSubclasses: Object.keys(EXACT_SUBCLASSES).length,
  };
}
