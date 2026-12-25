import { AlertTriangle, CheckCircle2, Copy, Info, XCircle } from 'lucide-react';
import type { CheckSeverity, ComponentCheck, ValidationIssue, ValidationStatus } from '../types';

export function StatusBadge({ status }: { status: ValidationStatus }) {
  if (status === 'Valid format') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-status-valid-border bg-status-valid-bg px-2 py-0.5 text-[11px] font-medium text-status-valid">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        Valid format
      </span>
    );
  }
  if (status === 'Unrecognised code') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-status-warn-border bg-status-warn-bg px-2 py-0.5 text-[11px] font-medium text-status-warn">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        Unrecognised code
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-status-invalid-border bg-status-invalid-bg px-2 py-0.5 text-[11px] font-medium text-status-invalid">
      <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      Invalid format
    </span>
  );
}

export function DuplicateBadge({
  count,
  lines,
}: {
  count: number;
  lines: number[];
}) {
  return (
    <span
      title={`Appears ${count} times (lines ${lines.join(', ')})`}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
    >
      <Copy className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      Duplicate &times;{count}
    </span>
  );
}

export function ErrorMessageList({ errors }: { errors: ValidationIssue[] }) {
  if (errors.length === 0) {
    return <span className="text-xs text-ink-faint">None</span>;
  }

  return (
    <ul className="space-y-1">
      {errors.map((err, idx) => (
        <li
          key={`${err.code}-${idx}`}
          className={`flex items-start gap-1.5 text-xs leading-snug ${
            err.severity === 'error' ? 'text-status-invalid' : 'text-status-warn'
          }`}
        >
          {err.severity === 'error' ? (
            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{err.message}</span>
        </li>
      ))}
    </ul>
  );
}

function checkIcon(status: CheckSeverity) {
  if (status === 'pass') {
    return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-valid" aria-hidden="true" />;
  }
  if (status === 'warning') {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-status-warn" aria-hidden="true" />;
  }
  if (status === 'fail') {
    return <XCircle className="h-3.5 w-3.5 shrink-0 text-status-invalid" aria-hidden="true" />;
  }
  return <Info className="h-3.5 w-3.5 shrink-0 text-status-info" aria-hidden="true" />;
}

function checkBorderClass(status: CheckSeverity) {
  if (status === 'pass') return 'border-gray-200 bg-white';
  if (status === 'warning') return 'border-status-warn-border bg-status-warn-bg/40';
  if (status === 'fail') return 'border-status-invalid-border bg-status-invalid-bg/40';
  return 'border-status-info-border bg-status-info-bg/40';
}

export function ChecksBreakdown({ checks }: { checks: ComponentCheck[] }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {checks.map((check) => (
        <div
          key={`${check.component}-${check.position}`}
          className={`rounded-field border px-3 py-2.5 ${checkBorderClass(check.status)}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {checkIcon(check.status)}
                <span className="text-xs font-semibold text-ink">
                  {check.label}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                Pos: {check.position}
              </p>
            </div>
            <span className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
              {check.value}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            {check.message}
          </p>
        </div>
      ))}
    </div>
  );
}
