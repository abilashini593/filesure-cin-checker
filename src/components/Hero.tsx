import { AlertCircle, CheckCircle2, FileSpreadsheet, Layers } from 'lucide-react';

export function Hero() {
  return (
    <section
      id="top"
      className="filesure-hero-bg border-b border-brand-border/60"
    >
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pb-10 sm:pt-11 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-border bg-white/90 px-3 py-1 text-xs font-medium text-brand-hover shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            Free Compliance Utility &middot; MCA Format Decoder
          </div>

          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[40px] sm:leading-[1.15]">
            CIN &amp; LLPIN Checker
          </h1>

          <p className="mt-2.5 text-base font-medium text-ink-body sm:text-lg">
            Decode and validate Indian company and LLP identification numbers in seconds.
          </p>

          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
            Validate multiple identifiers at once and understand exactly what each number represents.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 font-medium">
              <Layers className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              Mixed CIN &amp; LLPIN lists
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 text-status-valid" aria-hidden="true" />
              Component-level checks
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 font-medium">
              <FileSpreadsheet className="h-3.5 w-3.5 text-status-info" aria-hidden="true" />
              CSV &amp; Spreadsheet copy
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rust-border bg-rust-tint px-2.5 py-1 font-medium text-rust">
              <AlertCircle className="h-3.5 w-3.5 text-rust-dot" aria-hidden="true" />
              Format check only &middot; Not MCA verified
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
