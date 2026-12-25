import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  SearchX,
} from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InputSection } from './components/InputSection';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar } from './components/FilterBar';
import { ExportButtons } from './components/ExportButtons';
import { ResultsTable } from './components/ResultsTable';
import { ResultCard } from './components/ResultCard';
import { ReferenceGuide } from './components/ReferenceGuide';
import { Footer } from './components/Footer';
import {
  DEFAULT_CIN_CONFIG,
  type BatchSummary,
  type CINValidationConfig,
  type FilterOption,
  type ValidationResult,
} from './types';
import { countInputLines } from './utils/parseInput';
import { processIdentifiersAsync } from './utils/processBatch';
import { SAMPLE_IDENTIFIERS } from './utils/sampleData';

const PAGE_SIZE = 50;

export function App() {
  const [inputText, setInputText] = useState('');
  const [config, setConfig] = useState<CINValidationConfig>(DEFAULT_CIN_CONFIG);
  const [results, setResults] = useState<ValidationResult[] | null>(null);
  const [summary, setSummary] = useState<BatchSummary | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);
  const [processingTotal, setProcessingTotal] = useState(0);

  const inputCount = useMemo(() => countInputLines(inputText), [inputText]);

  const handleValidate = useCallback(async () => {
    const count = countInputLines(inputText);
    if (count === 0) return;

    setIsProcessing(true);
    setProgress(0);
    setProcessedCount(0);
    setProcessingTotal(count);

    try {
      const processed = await processIdentifiersAsync(inputText, {
        config,
        chunkSize: 250,
        onProgress: (pct, done, total) => {
          setProgress(pct);
          setProcessedCount(done);
          setProcessingTotal(total);
        },
      });
      setResults(processed.results);
      setSummary(processed.summary);
      setActiveFilter('all');
      setSearchQuery('');
      setCurrentPage(1);
      setExpandedIds(new Set());
    } finally {
      setIsProcessing(false);
    }
  }, [inputText, config]);

  const handleClear = useCallback(() => {
    setInputText('');
    setResults(null);
    setSummary(null);
    setActiveFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
    setExpandedIds(new Set());
  }, []);

  const handleLoadSample = useCallback(() => {
    setInputText(SAMPLE_IDENTIFIERS);
  }, []);

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const filteredResults = useMemo(() => {
    if (!results) return [];
    const q = searchQuery.trim().toUpperCase();

    return results.filter((item) => {
      if (activeFilter === 'valid' && item.status !== 'Valid format') return false;
      if (activeFilter === 'invalid' && item.status !== 'Invalid format') return false;
      if (activeFilter === 'unrecognised' && item.status !== 'Unrecognised code') return false;
      if (activeFilter === 'companies' && item.entityType !== 'Company') return false;
      if (
        activeFilter === 'llps' &&
        item.entityType !== 'Limited Liability Partnership'
      ) {
        return false;
      }

      if (!q) return true;

      return (
        item.originalInput.toUpperCase().includes(q) ||
        item.normalisedIdentifier.toUpperCase().includes(q) ||
        item.state.toUpperCase().includes(q) ||
        item.companyType.toUpperCase().includes(q) ||
        item.industryCode.toUpperCase().includes(q) ||
        (item.industryDescription?.toUpperCase().includes(q) ?? false) ||
        item.registrationNumber.toUpperCase().includes(q) ||
        item.status.toUpperCase().includes(q) ||
        item.entityType.toUpperCase().includes(q)
      );
    });
  }, [results, activeFilter, searchQuery]);

  // Reset to page 1 whenever filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredResults.slice(start, start + PAGE_SIZE);
  }, [filteredResults, safePage]);

  const rangeStart = filteredResults.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredResults.length);

  return (
    <div className="flex min-h-screen flex-col bg-surface-1">
      <Header />
      <Hero />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <InputSection
          value={inputText}
          onChange={setInputText}
          onValidate={handleValidate}
          onClear={handleClear}
          onLoadSample={handleLoadSample}
          inputCount={inputCount}
          isProcessing={isProcessing}
          progress={progress}
          processedCount={processedCount}
          processingTotal={processingTotal}
          config={config}
          onConfigChange={setConfig}
        />

        {results === null || summary === null ? (
          <section
            aria-label="Getting started prompt"
            className="rounded-card border border-dashed border-brand-border bg-white px-5 py-10 text-center"
          >
            <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-light text-brand">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-sm font-semibold text-ink sm:text-[15px]">
              Ready to validate your list
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
              Paste one or more CINs or LLPINs above and click <strong>Validate Identifiers</strong>, or click <strong>Load Sample</strong> to explore a mixed example list.
            </p>
          </section>
        ) : (
          <div className="space-y-5">
            <SummaryCards summary={summary} />

            <section
              aria-label="Validation results"
              className="space-y-4"
            >
              <div className="rounded-card border border-gray-200 bg-white p-4 shadow-card">
                <div className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-ink">
                        Validation Results
                      </h2>
                      <p className="text-xs text-ink-muted tabular-nums">
                        Showing {rangeStart.toLocaleString('en-IN')}&ndash;{rangeEnd.toLocaleString('en-IN')} of{' '}
                        {filteredResults.length.toLocaleString('en-IN')} matching{' '}
                        {filteredResults.length === 1 ? 'entry' : 'entries'}
                        {filteredResults.length !== summary.total &&
                          ` (filtered from ${summary.total.toLocaleString('en-IN')} total)`}
                        . Click any row to inspect component-level checks.
                      </p>
                    </div>
                    <ExportButtons results={results} />
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <FilterBar
                      activeFilter={activeFilter}
                      onFilterChange={setActiveFilter}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      summary={summary}
                      filteredCount={filteredResults.length}
                    />
                  </div>
                </div>
              </div>

              {filteredResults.length === 0 ? (
                <div className="rounded-card border border-gray-200 bg-white px-5 py-12 text-center shadow-card">
                  <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink-muted">
                    <SearchX className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">
                    No matching results
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-ink-muted">
                    No identifiers match the current filter and search criteria. Try clearing your search or switching back to <strong>All</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-4 inline-flex items-center rounded-control border border-brand px-3.5 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand-hover-bg"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <ResultsTable
                    results={paginatedResults}
                    expandedIds={expandedIds}
                    onToggleExpand={handleToggleExpand}
                  />

                  {/* Mobile & Tablet Cards */}
                  <div className="grid grid-cols-1 gap-3 lg:hidden">
                    {paginatedResults.map((item) => (
                      <ResultCard
                        key={item.id}
                        item={item}
                        isExpanded={expandedIds.has(item.id)}
                        onToggleExpand={() => handleToggleExpand(item.id)}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav
                      aria-label="Results pagination"
                      className="flex flex-col items-center justify-between gap-3 rounded-card border border-gray-200 bg-white px-4 py-3 text-xs shadow-card sm:flex-row"
                    >
                      <span className="text-ink-muted tabular-nums">
                        Page <strong className="text-ink">{safePage}</strong> of{' '}
                        <strong className="text-ink">{totalPages}</strong> &middot;{' '}
                        {PAGE_SIZE} results per page
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safePage <= 1}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-control border border-gray-300 bg-white px-3 py-1 font-medium text-ink-secondary transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                          }
                          disabled={safePage >= totalPages}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-control border border-gray-300 bg-white px-3 py-1 font-medium text-ink-secondary transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Next
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        <ReferenceGuide />
      </main>

      <Footer />
    </div>
  );
}

export default App;
