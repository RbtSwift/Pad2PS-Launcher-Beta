import { ArrowUpDown, Command, Plus, RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import type { LibrarySort, SmartCollection, SourceFilter } from '@/core/library';
import type { LibraryView } from '@/core/models';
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
  collection: SmartCollection;
  onCollectionChange: (value: SmartCollection) => void;
  platform: string;
  onPlatformChange: (value: string) => void;
  platformOptions: string[];
  genre: string;
  onGenreChange: (value: string) => void;
  genreOptions: string[];
  view: LibraryView;
  onViewChange: (value: LibraryView) => void;
  scanning: boolean;
  onAddGame: () => void;
  onOpenCommandPalette: () => void;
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
  collection,
  onCollectionChange,
  platform,
  onPlatformChange,
  platformOptions,
  genre,
  onGenreChange,
  genreOptions,
  view,
  onViewChange,
  scanning,
  onAddGame,
  onOpenCommandPalette,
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
  const collections: SmartCollection[] = ['all', 'favorites', 'recent', 'installed'];
  const views: LibraryView[] = ['grid', 'list', 'focus'];
  const nextCollection = collections[(collections.indexOf(collection) + 1) % collections.length];
  const nextView = views[(views.indexOf(view) + 1) % views.length];
  const nextPlatform = platformOptions[(platformOptions.indexOf(platform) + 1) % (platformOptions.length + 1)] ?? '';
  const nextGenre = genreOptions[(genreOptions.indexOf(genre) + 1) % (genreOptions.length + 1)] ?? '';
  const filterButton = `${secondaryButton} max-w-full`;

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
        onClick={() => onCollectionChange(nextCollection)}
        aria-label={`${t('library.collection')}: ${t(`collection.${collection}`)}`}
        title={`${t('library.collection')}: ${t(`collection.${collection}`)}`}
        className={filterButton}
      >
        <span>{t(`collection.${collection}`)}</span>
      </button>

      {platformOptions.length > 0 && (
        <button
          type="button"
          data-spatial="true"
          onClick={() => onPlatformChange(nextPlatform)}
          aria-label={`${t('library.platform')}: ${platform || t('library.allPlatforms')}`}
          title={`${t('library.platform')}: ${platform || t('library.allPlatforms')}`}
          className={filterButton}
        >
          <span className="truncate">{platform || t('library.allPlatforms')}</span>
        </button>
      )}

      {genreOptions.length > 0 && (
        <button
          type="button"
          data-spatial="true"
          onClick={() => onGenreChange(nextGenre)}
          aria-label={`${t('library.genre')}: ${genre || t('library.allGenres')}`}
          title={`${t('library.genre')}: ${genre || t('library.allGenres')}`}
          className={filterButton}
        >
          <span className="truncate">{genre || t('library.allGenres')}</span>
        </button>
      )}

      <button
        type="button"
        data-spatial="true"
        onClick={() => onViewChange(nextView)}
        aria-label={`${t('library.view')}: ${t(`view.${view}`)}`}
        title={`${t('library.view')}: ${t(`view.${view}`)}`}
        className={filterButton}
      >
        <span>{t(`view.${view}`)}</span>
      </button>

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
        onClick={onOpenCommandPalette}
        aria-label={t('palette.title')}
        title={`${t('palette.title')} · Ctrl+K`}
        className={secondaryButton}
      >
        <Command size={14} />
        <span>{t('palette.title')}</span>
        <kbd className="hidden text-[9px] opacity-60 sm:inline">Ctrl K</kbd>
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
