import type { AppSettings, Game, RouteId } from '@/core/models';
import type { LibrarySort, SourceFilter } from '@/core/library';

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
  screensaverActive: boolean;
  onScreensaverWake: () => void;
}
