import { FileSureWordmark } from './Header';

export function Footer() {
  return (
    <footer className="mt-14 bg-ink-footer text-[#e2e8f0]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <FileSureWordmark inverted />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#b9c4cf]">
              Instant compliance utilities and corporate intelligence tools for Chartered Accountants, Company Secretaries, lawyers, and finance teams.
            </p>
          </div>

          <div>
            <h3 className="inline-block border-b border-brand/70 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              Tool Scope
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-[#b9c4cf]">
              <li>Client-side CIN &amp; LLPIN format validator</li>
              <li>NIC-2004 / NIC-2008 division lookup</li>
              <li>Duplicate detection &amp; CSV / TSV export</li>
              <li>Zero server uploads &mdash; data stays in browser</li>
            </ul>
          </div>

          <div>
            <h3 className="inline-block border-b border-brand/70 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              Links &amp; Attribution
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-[#b9c4cf]">
              <li>
                <a
                  href="https://www.filesure.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#c79bd4]"
                >
                  FileSure Official Website &rarr;
                </a>
              </li>
              <li>
                <a
                  href="https://www.mca.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#c79bd4]"
                >
                  Ministry of Corporate Affairs (MCA)
                </a>
              </li>
              <li>
                <a
                  href="#format-guide"
                  className="transition-colors hover:text-[#c79bd4]"
                >
                  Format Reference Guide
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-[11px] leading-relaxed text-[#8fa0b3]">
          <p>
            Disclaimer: Format validation and decoding do not perform a live MCA registry lookup and do not confirm active registration, legal status, or stock-exchange listing. Always verify critical filings on the official MCA portal.
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[#b9c4cf]">
            <span>FileSure India Private Limited</span>
            <span className="font-mono text-[#c79bd4]">CIN: U62013MH2023PTC411571</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
