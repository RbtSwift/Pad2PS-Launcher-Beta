import type { AppSettings, Game, LibraryView, RouteId } from '@/core/models';
import type { LibrarySort, SmartCollection, SourceFilter } from '@/core/library';

export interface ScanSummary {
  ok: boolean;
  total: number;
  added: number;
  updated: number;
  errors: string[];
  messageKey?: string;
}

export interface ImportSummary {
  ok: boolean;
  total: number;
  added: number;
  updated: number;
  messageKey?: string;
}

export interface ShellProps {
  games: Game[];
  libraryCount: number;
  selectedGame: Game | null;
  route: RouteId;
  settings: AppSettings;
  t: (key: string) => string;
  query: string;
  onQueryChange: (value: string) => void;
  sourceFilter: SourceFilter;
  onSourceFilterChange: (value: SourceFilter) => void;
  collection: SmartCollection;
  onCollectionChange: (value: SmartCollection) => void;
  platformFilter: string;
  onPlatformFilterChange: (value: string) => void;
  platformOptions: string[];
  genreFilter: string;
  onGenreFilterChange: (value: string) => void;
  genreOptions: string[];
  view: LibraryView;
  onViewChange: (value: LibraryView) => void;
  sort: LibrarySort;
  onSortChange: (value: LibrarySort) => void;
  scanning: boolean;
  onScan: () => void;
  onScanAsync: () => Promise<ScanSummary>;
  onAddGame: () => void;
  onRouteChange: (route: RouteId) => void;
  onSelectGame: (id: string) => void;
  onOpenGame: (game: Game) => void;
  onToggleMode: () => void;
  onSettingsChange: (next: AppSettings) => void;
  onResetSettings: () => void;
  onImportSettings: (next: AppSettings) => void;
  folders: string[];
  onFoldersChange: (next: string[]) => void;
  onImportPad2ps: (raw: unknown) => ImportSummary;
  removedGames: Game[];
  onRestoreGame: (id: string) => void;
  onOpenCommandPalette: () => void;
  screensaverActive: boolean;
  onScreensaverWake: () => void;
}
