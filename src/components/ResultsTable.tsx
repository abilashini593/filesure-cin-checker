import { Fragment } from 'react';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';
import type { ValidationResult } from '../types';
import {
  ChecksBreakdown,
  DuplicateBadge,
  ErrorMessageList,
  StatusBadge,
} from './ErrorMessage';

interface ResultsTableProps {
  results: ValidationResult[];
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
}

function CINSegmentStrip({ cin }: { cin: string }) {
  const padded = cin.toUpperCase();
  const segments = [
    { label: 'Listing', value: padded.slice(0, 1) || '?', pos: '1', color: 'bg-brand-light text-brand-hover border-brand-border' },
    { label: 'NIC Code', value: padded.slice(1, 6) || '?', pos: '2–6', color: 'bg-status-info-bg text-status-info border-status-info-border' },
    { label: 'State', value: padded.slice(6, 8) || '?', pos: '7–8', color: 'bg-rust-tint text-rust border-rust-border' },
    { label: 'Year', value: padded.slice(8, 12) || '?', pos: '9–12', color: 'bg-status-valid-bg text-status-valid border-status-valid-border' },
    { label: 'Type', value: padded.slice(12, 15) || '?', pos: '13–15', color: 'bg-brand-light text-brand-hover border-brand-border' },
    { label: 'Reg No.', value: padded.slice(15, 21) || '?', pos: '16–21', color: 'bg-surface-2 text-ink border-gray-300' },
  ];

  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5">
      {segments.map((seg) => (
        <div
          key={seg.pos}
          className={`flex flex-col rounded-md border px-2.5 py-1 ${seg.color}`}
        >
          <span className="font-mono text-xs font-semibold tracking-wider">
            {seg.value}
          </span>
          <span className="text-[10px] font-medium opacity-80">
            {seg.label} ({seg.pos})
          </span>
        </div>
      ))}
    </div>
  );
}

function LLPINSegmentStrip({
  prefix,
  registrationSegment,
  hasHyphen,
}: {
  prefix: string;
  registrationSegment: string;
  hasHyphen: boolean;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5">
      <div className="flex flex-col rounded-md border border-brand-border bg-brand-light px-2.5 py-1 text-brand-hover">
        <span className="font-mono text-xs font-semibold tracking-wider">
          {prefix || '?'}
        </span>
        <span className="text-[10px] font-medium opacity-80">
          Prefix (3 letters)
        </span>
      </div>
      <div className="flex flex-col rounded-md border border-gray-200 bg-surface-2 px-2 py-1 text-ink-muted">
        <span className="font-mono text-xs font-semibold">{hasHyphen ? '-' : '·'}</span>
        <span className="text-[10px] font-medium">
          {hasHyphen ? 'Hyphen' : 'Optional'}
        </span>
      </div>
      <div className="flex flex-col rounded-md border border-status-info-border bg-status-info-bg px-2.5 py-1 text-status-info">
        <span className="font-mono text-xs font-semibold tracking-wider">
          {registrationSegment || '?'}
        </span>
        <span className="text-[10px] font-medium opacity-80">
          Reg. segment (4 digits)
        </span>
      </div>
    </div>
  );
}

export { CINSegmentStrip, LLPINSegmentStrip };

export function ResultsTable({
  results,
  expandedIds,
  onToggleExpand,
}: ResultsTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-card border border-gray-200 bg-white shadow-card lg:block">
      <div className="table-scroll overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200 bg-surface-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              <th className="w-9 px-3 py-3" aria-label="Expand details" />
              <th className="px-3 py-3">Identifier</th>
              <th className="px-3 py-3">Entity Type</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Listing</th>
              <th className="px-3 py-3">State</th>
              <th className="px-3 py-3">Year</th>
              <th className="px-3 py-3">Company Type</th>
              <th className="px-3 py-3">Industry Code</th>
              <th className="px-3 py-3">Reg. No.</th>
              <th className="px-3 py-3">Errors / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {results.map((item) => {
              const isExpanded = expandedIds.has(item.id);
              const isLLP = item.entityType === 'Limited Liability Partnership';
              const rowBg = item.isDuplicate
                ? 'bg-amber-50/55 hover:bg-amber-50/90'
                : 'bg-white hover:bg-surface-1';

              return (
                <Fragment key={item.id}>
                  <tr
                    className={`cursor-pointer transition-colors ${rowBg}`}
                    onClick={() => onToggleExpand(item.id)}
                  >
                    <td className="px-3 py-3 align-top">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleExpand(item.id);
                        }}
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} details for ${item.originalInput}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-ink-muted transition-colors hover:border-brand hover:text-brand"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[13px] font-semibold tracking-wide text-ink">
                          {item.originalInput}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-faint">
                          <span className="tabular-nums">Line {item.lineNumber}</span>
                          {item.normalisedIdentifier !== item.originalInput && (
                            <span className="font-mono text-[10px] text-ink-muted">
                              &rarr; {item.normalisedIdentifier}
                            </span>
                          )}
                          {item.isDuplicate && (
                            <DuplicateBadge
                              count={item.duplicateCount}
                              lines={item.duplicateLines}
                            />
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top text-ink-body">
                      <span className="whitespace-nowrap font-medium">
                        {isLLP ? 'LLP' : item.entityType}
                      </span>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={item.status} />
                        <span className="text-[10px] text-ink-faint">
                          Not MCA verified
                        </span>
                      </div>
                    </td>

                    {isLLP ? (
                      <td
                        colSpan={5}
                        className="px-3 py-3 align-top text-xs italic text-ink-faint"
                      >
                        <div className="flex items-center gap-1.5">
                          <Info className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
                          <span>
                            Not encoded in LLPIN (prefix:{' '}
                            <span className="font-mono not-italic font-medium text-ink">
                              {item.decodedLLPIN?.prefix || '—'}
                            </span>
                            )
                          </span>
                        </div>
                      </td>
                    ) : (
                      <>
                        <td className="px-3 py-3 align-top whitespace-nowrap text-ink-body">
                          {item.listingStatus}
                        </td>
                        <td className="px-3 py-3 align-top text-ink-body">
                          <span className="block max-w-[140px] leading-snug">
                            {item.state}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top font-mono tabular-nums text-ink-body">
                          {item.incorporationYear}
                        </td>
                        <td className="px-3 py-3 align-top text-ink-body">
                          <span className="block max-w-[160px] leading-snug">
                            {item.companyType}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="flex max-w-[175px] flex-col gap-0.5">
                            <span className="font-mono font-medium text-ink">
                              {item.industryCode}
                            </span>
                            {item.industryDescription && (
                              <span
                                className="line-clamp-2 text-[11px] leading-snug text-ink-muted"
                                title={item.industryDescription}
                              >
                                {item.industryDescription}
                              </span>
                            )}
                          </div>
                        </td>
                      </>
                    )}

                    <td className="px-3 py-3 align-top font-mono tabular-nums text-ink">
                      {item.registrationNumber}
                    </td>

                    <td className="max-w-[240px] px-3 py-3 align-top">
                      <ErrorMessageList errors={item.errors} />
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-surface-1/90">
                      <td colSpan={11} className="border-t border-gray-100 px-5 py-4">
                        <div className="animate-fade-slide">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                              Decoded Breakdown &amp; Validation Checks &mdash;{' '}
                              <span className="font-mono text-ink">
                                {item.normalisedIdentifier}
                              </span>
                            </h4>
                            <span className="rounded-full border border-rust-border bg-rust-tint px-2.5 py-0.5 text-[11px] font-medium text-rust">
                              Format check only &middot; Not MCA verified
                            </span>
                          </div>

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

                          {item.isDuplicate && (
                            <div className="mb-3 rounded-field border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                              <strong>Duplicate detected:</strong> Normalised identifier{' '}
                              <span className="font-mono font-semibold">
                                {item.normalisedIdentifier}
                              </span>{' '}
                              appears {item.duplicateCount} times in your input (lines{' '}
                              {item.duplicateLines.join(', ')}). All occurrences are preserved.
                            </div>
                          )}

                          <ChecksBreakdown checks={item.checks} />
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
