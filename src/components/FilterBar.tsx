import { Search, X } from 'lucide-react';
import type { BatchSummary, FilterOption } from '../types';

interface FilterBarProps {
  activeFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  summary: BatchSummary;
  filteredCount: number;
}

export function FilterBar({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  summary,
  filteredCount,
}: FilterBarProps) {
  const filters: { id: FilterOption; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'valid', label: 'Valid', count: summary.valid },
    { id: 'invalid', label: 'Invalid', count: summary.invalid },
    { id: 'companies', label: 'Companies', count: summary.companies },
    { id: 'llps', label: 'LLPs', count: summary.llps },
    { id: 'unrecognised', label: 'Unrecognised codes', count: summary.unrecognised },
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Filter validation results"
      >
        {filters.map((f) => {
          const isActive = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(f.id)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-brand bg-brand text-white shadow-sm'
                  : 'border-gray-200 bg-white text-ink-secondary hover:border-brand-border hover:bg-brand-light hover:text-brand-hover'
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[11px] tabular-nums ${
                  isActive ? 'bg-white/20 text-white' : 'bg-surface-2 text-ink-muted'
                }`}
              >
                {f.count.toLocaleString('en-IN')}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative w-full lg:w-72">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search identifier, state, code..."
          aria-label="Search validation results"
          className="h-9 w-full rounded-field border border-gray-300 bg-white pl-9 pr-8 text-xs text-ink placeholder:text-gray-400 transition-shadow focus:border-brand focus:outline-none focus:shadow-brand-ring sm:text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <span className="sr-only" aria-live="polite">
        Showing {filteredCount} matching results
      </span>
    </div>
  );
}
