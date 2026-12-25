import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SAMPLE_PLACEHOLDER } from '../utils/sampleData';
import type { CINValidationConfig } from '../types';

interface InputSectionProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onClear: () => void;
  onLoadSample: () => void;
  inputCount: number;
  isProcessing: boolean;
  progress: number;
  processedCount: number;
  processingTotal: number;
  config: CINValidationConfig;
  onConfigChange: (config: CINValidationConfig) => void;
}

export function InputSection({
  value,
  onChange,
  onValidate,
  onClear,
  onLoadSample,
  inputCount,
  isProcessing,
  progress,
  processedCount,
  processingTotal,
  config,
  onConfigChange,
}: InputSectionProps) {
  const [showSettings, setShowSettings] = useState(false);
  const canValidate = inputCount > 0 && !isProcessing;
  const currentYear = new Date().getFullYear();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canValidate) {
      e.preventDefault();
      onValidate();
    }
  };

  return (
    <section
      aria-label="Identifier input"
      className="rounded-card border border-gray-200 bg-white p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <label
            htmlFor="identifier-input"
            className="flex items-center gap-2 text-sm font-semibold text-ink sm:text-[15px]"
          >
            <ClipboardPaste className="h-4 w-4 text-brand" aria-hidden="true" />
            Paste CINs and LLPINs
          </label>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            Paste one identifier per line. Mix CINs and LLPINs in any order &mdash; blank lines, case differences, and extra spaces are handled automatically.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            data-testid="input-count"
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums ${
              inputCount > 0
                ? 'border-brand-border bg-brand-light text-brand-hover'
                : 'border-gray-200 bg-surface-2 text-ink-muted'
            }`}
          >
            {inputCount === 0
              ? '0 identifiers'
              : `${inputCount.toLocaleString('en-IN')} ${inputCount === 1 ? 'identifier' : 'identifiers'}`}
          </span>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1 text-xs font-medium transition-colors ${
              showSettings
                ? 'border-brand bg-brand-light text-brand-hover'
                : 'border-gray-200 bg-white text-ink-muted hover:bg-surface-2 hover:text-ink'
            }`}
            aria-expanded={showSettings}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Year Range
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="animate-fade-slide mt-3 flex flex-wrap items-end gap-4 rounded-field border border-brand-border bg-brand-light/50 px-3.5 py-3 text-xs">
          <div>
            <label
              htmlFor="min-year"
              className="block font-medium text-ink-secondary"
            >
              Min Incorporation Year
            </label>
            <input
              id="min-year"
              type="number"
              min={1700}
              max={config.maxYear}
              value={config.minYear}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed >= 1700) {
                  onConfigChange({ ...config, minYear: Math.min(parsed, config.maxYear) });
                }
              }}
              className="mt-1 w-28 rounded-control border border-gray-300 bg-white px-2.5 py-1.5 font-mono text-xs text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-soft"
            />
          </div>
          <div>
            <label
              htmlFor="max-year"
              className="block font-medium text-ink-secondary"
            >
              Max Incorporation Year
            </label>
            <input
              id="max-year"
              type="number"
              min={config.minYear}
              max={currentYear + 5}
              value={config.maxYear}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed <= currentYear + 5) {
                  onConfigChange({ ...config, maxYear: Math.max(parsed, config.minYear) });
                }
              }}
              className="mt-1 w-28 rounded-control border border-gray-300 bg-white px-2.5 py-1.5 font-mono text-xs text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-soft"
            />
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-muted">
            CIN incorporation years outside <span className="font-mono font-medium text-ink">{config.minYear}&ndash;{config.maxYear}</span> will be flagged during validation.
          </p>
        </div>
      )}

      <div className="mt-3.5">
        <textarea
          id="identifier-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={7}
          spellCheck={false}
          autoCapitalize="characters"
          autoCorrect="off"
          placeholder={SAMPLE_PLACEHOLDER}
          className="block w-full resize-y rounded-field border border-gray-300 bg-surface-1 px-3.5 py-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-gray-400 transition-shadow focus:border-brand focus:bg-white focus:outline-none focus:shadow-brand-ring sm:text-sm"
        />
      </div>

      {isProcessing && (
        <div
          className="mt-3 rounded-control border border-brand-border bg-brand-light/60 px-3 py-2"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-xs font-medium text-brand-hover">
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Validating identifiers&hellip;
            </span>
            <span className="tabular-nums">
              {processedCount.toLocaleString('en-IN')} / {processingTotal.toLocaleString('en-IN')} ({progress}%)
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-brand transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isProcessing}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-control border border-brand bg-white px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-brand-hover-bg hover:text-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Load Sample
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={value.length === 0 || isProcessing}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-control border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>

          <span className="hidden text-xs text-ink-faint lg:inline">
            Tip: Press <kbd className="rounded border border-gray-200 bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-ink-secondary">Ctrl</kbd>+<kbd className="rounded border border-gray-200 bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-ink-secondary">Enter</kbd> to validate
          </span>
        </div>

        <button
          type="button"
          onClick={onValidate}
          disabled={!canValidate}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[7px] bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none sm:w-auto"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Validating&hellip;
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Validate Identifiers
            </>
          )}
        </button>
      </div>
    </section>
  );
}
