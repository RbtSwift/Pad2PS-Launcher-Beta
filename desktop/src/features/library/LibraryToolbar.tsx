import { ArrowUpDown, Plus, RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import type { LibrarySort, SourceFilter } from '@/core/library';
import {
  SORT_ORDER,
  SOURCE_FILTER_ORDER,
  SOURCE_LABEL_KEYS,
} from '@/core/library';

interface LibraryToolbarProps {
  variant: 'desktop' | 'bigpicture';
  query: string;
  onQueryChange: (value: string) => void;
  sourceFilter: SourceFilter;
  onSourceFilterChange: (value: SourceFilter) => void;
  sort: LibrarySort;
  onSortChange: (value: LibrarySort) => void;
  scanning: boolean;
  onAddGame: () => void;
  onScan: () => void;
  t: (key: string) => string;
}

export function LibraryToolbar({
  variant,
  query,
  onQueryChange,
  sourceFilter,
  onSourceFilterChange,
  sort,
  onSortChange,
  scanning,
  onAddGame,
  onScan,
  t,
}: LibraryToolbarProps) {
  const big = variant === 'bigpicture';
  const inputClass = big
    ? 'w-full rounded-full border border-white/10 bg-white/10 py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-white/40 sm:w-64'
    : 'w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] sm:w-64';
  const secondaryButton = big
    ? 'flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/85 backdrop-blur-md transition-colors hover:bg-white/10'
    : 'flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]';
  const primaryButton =
    'flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]';

  const nextSource = SOURCE_FILTER_ORDER[(SOURCE_FILTER_ORDER.indexOf(sourceFilter) + 1) % SOURCE_FILTER_ORDER.length];
  const nextSort = SORT_ORDER[(SORT_ORDER.indexOf(sort) + 1) % SORT_ORDER.length];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="relative">
        <Search
          size={15}
          className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
            big ? 'text-white/45' : 'text-[var(--text-secondary)]'
          }`}
        />
        <input
          type="search"
          data-spatial="true"
          data-bp-text-input="true"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={t('library.search')}
          aria-label={t('library.searchLabel')}
          className={inputClass}
        />
      </div>

      <button
        type="button"
        data-spatial="true"
        onClick={() => onSourceFilterChange(nextSource)}
        aria-label={`${t('library.sourceFilter')}: ${t(SOURCE_LABEL_KEYS[sourceFilter])}`}
        title={`${t('library.sourceFilter')}: ${t(SOURCE_LABEL_KEYS[sourceFilter])}`}
        className={secondaryButton}
      >
        <SlidersHorizontal size={14} />
        <span>{t(SOURCE_LABEL_KEYS[sourceFilter])}</span>
      </button>

      <button
        type="button"
        data-spatial="true"
        onClick={() => onSortChange(nextSort)}
        aria-label={`${t('library.sort')}: ${t(`sort.${sort}`)}`}
        title={`${t('library.sort')}: ${t(`sort.${sort}`)}`}
        className={secondaryButton}
      >
        <ArrowUpDown size={14} />
        <span>{t(`sort.${sort}`)}</span>
      </button>

      <button
        type="button"
        data-spatial="true"
        onClick={onScan}
        disabled={scanning}
        aria-label={scanning ? t('library.scanning') : t('library.scan')}
        className={`${secondaryButton} disabled:cursor-wait disabled:opacity-60`}
      >
        <RefreshCw size={14} className={scanning ? 'animate-spin' : ''} />
        <span>{scanning ? t('library.scanning') : t('library.scan')}</span>
      </button>

      <button
        type="button"
        data-spatial="true"
        onClick={onAddGame}
        className={primaryButton}
        style={{
          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
          boxShadow: '0 8px 22px rgba(var(--accent-rgb), 0.3)',
        }}
      >
        <Plus size={15} />
        <span>{t('library.add')}</span>
      </button>
    </div>
  );
}
