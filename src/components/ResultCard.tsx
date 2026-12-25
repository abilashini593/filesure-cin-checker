import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ValidationResult } from '../types';
import {
  ChecksBreakdown,
  DuplicateBadge,
  ErrorMessageList,
  StatusBadge,
} from './ErrorMessage';
import { CINSegmentStrip, LLPINSegmentStrip } from './ResultsTable';

interface ResultCardProps {
  item: ValidationResult;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function ResultCard({ item, isExpanded, onToggleExpand }: ResultCardProps) {
  const isLLP = item.entityType === 'Limited Liability Partnership';

  return (
    <article
      className={`overflow-hidden rounded-card border shadow-card transition-colors ${
        item.isDuplicate
          ? 'border-amber-300 bg-amber-50/40'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
              <span className="tabular-nums">Line {item.lineNumber}</span>
              <span>&middot;</span>
              <span className="font-medium text-ink-secondary">
                {item.entityType}
              </span>
            </div>
            <div className="shrink-0">
              <StatusBadge status={item.status} />
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[13px] font-semibold tracking-wide text-ink break-words">
              {item.originalInput}
            </p>
            {item.normalisedIdentifier !== item.originalInput && (
              <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                Normalised: {item.normalisedIdentifier}
              </p>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {item.isDuplicate && (
            <DuplicateBadge
              count={item.duplicateCount}
              lines={item.duplicateLines}
            />
          )}
          <span className="rounded-full border border-rust-border bg-rust-tint px-2 py-0.5 text-[10px] font-medium text-rust">
            Not MCA verified
          </span>
        </div>

        {isLLP ? (
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 rounded-field border border-gray-100 bg-surface-1 p-3 text-xs">
            <div>
              <dt className="text-[11px] text-ink-faint">Prefix</dt>
              <dd className="font-mono font-medium text-ink">
                {item.decodedLLPIN?.prefix || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-faint">Registration Segment</dt>
              <dd className="font-mono font-medium text-ink">
                {item.registrationNumber}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] text-ink-faint">Other Metadata</dt>
              <dd className="italic text-ink-muted">
                State, year, listing status &amp; company type are not encoded in LLPIN.
              </dd>
            </div>
          </dl>
        ) : (
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-field border border-gray-100 bg-surface-1 p-3 text-xs">
            <div>
              <dt className="text-[11px] text-ink-faint">Listing Status</dt>
              <dd className="font-medium text-ink">{item.listingStatus}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-faint">Incorp. Year</dt>
              <dd className="font-mono font-medium text-ink tabular-nums">
                {item.incorporationYear}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-faint">State / UT</dt>
              <dd className="font-medium text-ink">{item.state}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-faint">Reg. Number</dt>
              <dd className="font-mono font-medium text-ink tabular-nums">
                {item.registrationNumber}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] text-ink-faint">Company Type</dt>
              <dd className="font-medium text-ink">{item.companyType}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] text-ink-faint">Industry Code (NIC)</dt>
              <dd className="text-ink">
                <span className="font-mono font-medium">{item.industryCode}</span>
                {item.industryDescription && (
                  <span className="mt-0.5 block text-[11px] leading-snug text-ink-muted">
                    {item.industryDescription}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        )}

        {item.errors.length > 0 && (
          <div className="mt-3 rounded-field border border-status-invalid-border/70 bg-status-invalid-bg/40 p-2.5">
            <ErrorMessageList errors={item.errors} />
          </div>
        )}

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-control border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-brand-border hover:bg-brand-light hover:text-brand-hover"
        >
          <span>{isExpanded ? 'Hide detailed checks' : 'View detailed checks'}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {isExpanded && (
          <div className="animate-fade-slide mt-3 border-t border-gray-100 pt-3">
            {item.detectedType === 'CIN' && (
              <CINSegmentStrip cin={item.normalisedIdentifier} />
            )}
            {item.detectedType === 'LLPIN' && item.decodedLLPIN && (
              <LLPINSegmentStrip
                prefix={item.decodedLLPIN.prefix}
                registrationSegment={item.decodedLLPIN.registrationSegment}
                hasHyphen={item.decodedLLPIN.hasHyphen}
              />
            )}
            <ChecksBreakdown checks={item.checks} />
          </div>
        )}
      </div>
    </article>
  );
}
