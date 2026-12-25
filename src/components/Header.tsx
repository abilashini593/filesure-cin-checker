import { useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export function FileSureWordmark({ inverted = false }: { inverted?: boolean }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="https://www.filesure.in/brand/ds-filesure-logo.png"
        alt="FileSure"
        className={`h-6 w-auto select-none object-contain ${
          inverted ? 'brightness-125 contrast-110' : ''
        }`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="7"
          fill={inverted ? '#c79bd4' : '#a860b9'}
        />
        <rect x="7" y="7" width="8" height="4" rx="1" fill="#ffffff" />
        <rect x="7" y="13" width="5" height="4" rx="1" fill="#ffffff" />
        <rect
          x="14"
          y="13"
          width="11"
          height="4"
          rx="1"
          fill="#f6eff8"
          fillOpacity="0.9"
        />
        <rect x="7" y="19" width="5" height="6" rx="1" fill="#ffffff" />
        <rect x="14" y="19" width="5" height="6" rx="1" fill="#ffffff" />
        <rect
          x="21"
          y="19"
          width="4"
          height="6"
          rx="1"
          fill="#f6eff8"
          fillOpacity="0.72"
        />
      </svg>
      <span
        className={`text-[17px] font-bold tracking-[0.06em] ${
          inverted ? 'text-[#c79bd4]' : 'text-brand'
        }`}
      >
        FILESURE
      </span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 h-[60px] border-b border-gray-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="#top"
            className="inline-flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="FileSure CIN & LLPIN Checker home"
          >
            <FileSureWordmark />
          </a>
          <span className="hidden h-5 w-px bg-gray-200 sm:inline-block" aria-hidden="true" />
          <span className="hidden truncate text-sm font-medium text-ink sm:inline-block">
            CIN &amp; LLPIN Checker
          </span>
        </div>

        <nav className="flex shrink-0 items-center gap-2 sm:gap-4" aria-label="Utility navigation">
          <a
            href="#format-guide"
            className="hidden items-center gap-1.5 rounded-control px-2.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-brand-light hover:text-brand-hover md:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Format Guide
          </a>
          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[7px] border border-brand px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand-hover-bg hover:text-brand-hover sm:text-sm"
          >
            <span>filesure.in</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
