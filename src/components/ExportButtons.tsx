import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, XCircle } from 'lucide-react';
import type { ValidationResult } from '../types';
import { copyResultsAsTSV, downloadCSV } from '../utils/exportCSV';

interface ExportButtonsProps {
  results: ValidationResult[];
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

export function ExportButtons({ results }: ExportButtonsProps) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const showToast = (next: ToastState) => {
    setToast(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setToast(null);
      setCopied(false);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const disabled = results.length === 0;

  const handleDownload = () => {
    try {
      const filename = downloadCSV(results);
      showToast({
        type: 'success',
        message: `Downloaded ${filename} (${results.length.toLocaleString('en-IN')} rows).`,
      });
    } catch {
      showToast({
        type: 'error',
        message: 'Could not generate CSV file. Please try again.',
      });
    }
  };

  const handleCopy = async () => {
    try {
      await copyResultsAsTSV(results);
      setCopied(true);
      showToast({
        type: 'success',
        message: `Copied ${results.length.toLocaleString('en-IN')} row${results.length === 1 ? '' : 's'} as tab-separated values.`,
      });
    } catch {
      showToast({
        type: 'error',
        message: 'Clipboard access failed. Please use Download CSV instead.',
      });
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-fade-slide inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1.5 text-xs font-medium ${
            toast.type === 'success'
              ? 'border-status-valid-border bg-status-valid-bg text-status-valid'
              : 'border-status-invalid-border bg-status-invalid-bg text-status-invalid'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          disabled={disabled}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-control border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial sm:text-sm"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-status-valid" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{copied ? 'Copied' : 'Copy Results'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={disabled}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-control border border-brand bg-brand-light px-3 py-1.5 text-xs font-semibold text-brand-hover transition-colors hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial sm:text-sm"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download CSV</span>
        </button>
      </div>
    </div>
  );
}
