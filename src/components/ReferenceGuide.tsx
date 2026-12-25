import { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { getReferenceCounts } from '../utils/decodeCIN';

export function ReferenceGuide() {
  const [open, setOpen] = useState(false);
  const counts = getReferenceCounts();

  return (
    <section
      id="format-guide"
      className="rounded-card border border-gray-200 bg-white shadow-card"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-surface-1 sm:px-6"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand">
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-ink">
              MCA Identifier Format Reference &amp; Validation Scope
            </h2>
            <p className="text-xs text-ink-muted">
              {counts.states} state/ROC codes &middot; {counts.companyTypes} company classifications &middot; NIC-2004 &amp; NIC-2008 divisions
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="animate-fade-slide border-t border-gray-200 px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-hover">
                CIN &mdash; 21-Character Corporate Identity Number
              </h3>
              <p className="mt-1.5 font-mono text-xs text-ink-secondary">
                Example: <span className="font-semibold text-ink">L17110MH1973PLC019786</span>
              </p>
              <div className="mt-3 overflow-hidden rounded-field border border-gray-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-2 text-[11px] font-semibold text-ink-muted">
                    <tr>
                      <th className="px-3 py-2">Pos</th>
                      <th className="px-3 py-2">Len</th>
                      <th className="px-3 py-2">Component</th>
                      <th className="px-3 py-2">Rule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-ink-secondary">
                    <tr><td className="px-3 py-1.5 font-mono">1</td><td className="px-3 py-1.5">1</td><td className="px-3 py-1.5 font-medium text-ink">Listing status</td><td className="px-3 py-1.5">L (Listed) or U (Unlisted)</td></tr>
                    <tr><td className="px-3 py-1.5 font-mono">2&ndash;6</td><td className="px-3 py-1.5">5</td><td className="px-3 py-1.5 font-medium text-ink">Industry code</td><td className="px-3 py-1.5">5 digits (NIC-2004 / NIC-2008)</td></tr>
                    <tr><td className="px-3 py-1.5 font-mono">7&ndash;8</td><td className="px-3 py-1.5">2</td><td className="px-3 py-1.5 font-medium text-ink">State / ROC</td><td className="px-3 py-1.5">2 letters (e.g., MH, KA, DL, TS, PN)</td></tr>
                    <tr><td className="px-3 py-1.5 font-mono">9&ndash;12</td><td className="px-3 py-1.5">4</td><td className="px-3 py-1.5 font-medium text-ink">Incorp. year</td><td className="px-3 py-1.5">4 digits within configured range</td></tr>
                    <tr><td className="px-3 py-1.5 font-mono">13&ndash;15</td><td className="px-3 py-1.5">3</td><td className="px-3 py-1.5 font-medium text-ink">Company type</td><td className="px-3 py-1.5">PLC, PTC, OPC, NPL, GOI, SGC, FTC&hellip;</td></tr>
                    <tr><td className="px-3 py-1.5 font-mono">16&ndash;21</td><td className="px-3 py-1.5">6</td><td className="px-3 py-1.5 font-medium text-ink">Reg. number</td><td className="px-3 py-1.5">6 sequential ROC digits</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-hover">
                  LLPIN &mdash; LLP Identification Number
                </h3>
                <p className="mt-1.5 font-mono text-xs text-ink-secondary">
                  Accepted: <span className="font-semibold text-ink">AAA-1234</span> or{' '}
                  <span className="font-semibold text-ink">AAA1234</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  Consists of exactly 3 alphabetic prefix characters followed by an optional hyphen and 4 numeric digits. Both forms are normalised to <span className="font-mono font-medium">AAA-1234</span> for duplicate detection. LLPIN does not encode state, incorporation year, listing status, industry code, or company type.
                </p>
              </div>

              <div className="rounded-field border border-rust-border bg-rust-tint p-3.5 text-xs leading-relaxed text-rust">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rust-dot" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">What format validation cannot verify</p>
                    <p className="mt-1">
                      This tool runs 100% in your browser with no external API calls. A <strong>Valid format</strong> result confirms only structural and local dictionary checks &mdash; it does <strong>not</strong> confirm whether an entity is registered, active, struck off, listed, or renamed on the official Ministry of Corporate Affairs (MCA) registry.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
