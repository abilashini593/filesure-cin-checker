import {
  Building2,
  CheckCircle2,
  CopyCheck,
  FileWarning,
  Layers,
  Scale,
  XCircle,
} from 'lucide-react';
import type { BatchSummary } from '../types';

interface SummaryCardsProps {
  summary: BatchSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total Processed',
      value: summary.total,
      icon: Layers,
      accent: 'text-brand',
      bg: 'bg-brand-light',
      border: 'border-brand-border/80',
    },
    {
      label: 'Valid Format',
      value: summary.valid,
      icon: CheckCircle2,
      accent: 'text-status-valid',
      bg: 'bg-status-valid-bg',
      border: 'border-status-valid-border/80',
    },
    {
      label: 'Invalid Format',
      value: summary.invalid,
      icon: XCircle,
      accent: 'text-status-invalid',
      bg: 'bg-status-invalid-bg',
      border: 'border-status-invalid-border/80',
    },
    {
      label: 'Companies (CIN)',
      value: summary.companies,
      icon: Building2,
      accent: 'text-status-info',
      bg: 'bg-status-info-bg',
      border: 'border-status-info-border/80',
    },
    {
      label: 'LLPs (LLPIN)',
      value: summary.llps,
      icon: Scale,
      accent: 'text-ink',
      bg: 'bg-surface-2',
      border: 'border-gray-200',
    },
  ];

  return (
    <section aria-label="Validation summary" className="animate-fade-slide">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="font-medium text-ink-secondary">
          Summary of complete processed dataset
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <CopyCheck className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            Unique identifiers:{' '}
            <strong className="font-semibold text-ink">
              {summary.uniqueCount.toLocaleString('en-IN')}
            </strong>
          </span>
          {summary.duplicateEntries > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-status-warn-border bg-status-warn-bg px-2 py-0.5 font-medium text-status-warn">
              {summary.duplicateEntries.toLocaleString('en-IN')} duplicate{' '}
              {summary.duplicateEntries === 1 ? 'entry' : 'entries'} ({summary.duplicateGroups}{' '}
              {summary.duplicateGroups === 1 ? 'group' : 'groups'})
            </span>
          )}
          {summary.unrecognised > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-rust-border bg-rust-tint px-2 py-0.5 font-medium text-rust">
              <FileWarning className="h-3 w-3" aria-hidden="true" />
              {summary.unrecognised.toLocaleString('en-IN')} unrecognised code
              {summary.unrecognised === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-card border bg-white p-3.5 shadow-card sm:p-4 ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              } ${card.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  {card.label}
                </span>
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${card.bg}`}
                >
                  <Icon className={`h-3.5 w-3.5 ${card.accent}`} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-[26px]">
                {card.value.toLocaleString('en-IN')}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
