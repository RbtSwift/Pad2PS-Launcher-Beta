export type LauncherMode = 'desktop' | 'bigpicture';

export type StartRoute = 'library' | 'favorites';

export type RouteId = StartRoute | 'settings';

export type Language = 'pt-BR' | 'en-US';
export type MetadataSourceId = 'steam' | 'steamgriddb';
export type LibraryView = 'grid' | 'list' | 'focus';

export type Platform =
  | 'Steam'
  | 'Epic'
  | 'GOG'
  | 'Lutris'
  | 'Emulador'
  | 'Outro';

export type ThemeId =
  | 'pad2ps-default'
  | 'futuristic'
  | 'horror'
  | 'cute'
  | 'pixel'
  | 'ps2-classic'
  | 'synthwave'
  | 'clean-light'
  | 'emerald-matrix';

export type CoverSize = 'small' | 'medium' | 'large';

export type UiDensity = 'comfortable' | 'compact';

export type BigPictureLayout = 'cinema' | 'shelves' | 'tiles' | 'compact' | 'dock';

export type ScreensaverStyle = 'minimal' | 'slideshow';

export type ControllerLayout = 'auto' | 'playstation' | 'xbox' | 'nintendo';

export interface ControllerButtonMap {
  confirm: number;
  back: number;
  guide: number;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  hex: string;
  rgb: string;
  secondaryHex: string;
  bgDeep: string;
  bgSurface: string;
  isLight?: boolean;
}

export type GameSourceId = 'steam' | 'heroic' | 'lutris' | 'emulator' | 'manual';

export type CoverSource = 'generated' | 'steam' | 'steamgriddb' | 'libretro' | 'manual';

/** Origem de um jogo. Um jogo pode ter várias origens (histórico de plataformas). */
export interface GameSource {
  type: GameSourceId;
  id: string;
  label: string;
}

export interface Game {
  id: string;
  title: string;
  platform: Platform;
  platformLabel: string;
  genre: string;
  releaseYear: number;
  favorite: boolean;
  hoursPlayed: number;
  lastPlayed?: string;
  playCount: number;
  addedAt: string;
  accent: string;
  accent2: string;
  description: string;
  /** Origem principal. */
  source: GameSourceId;
  /** Histórico de origens do mesmo jogo, sem duplicar a entrada. */
  sources: GameSource[];
  /** Linha de comando ou executável. */
  command: string;
  args: string[];
  workingDir?: string;
  /** URL de protocolo (steam://, heroic://, lutris:) usada como alternativa. */
  launchUrl?: string;
  coverUrl?: string;
  coverSource?: CoverSource;
  steamAppId?: number;
  consoleSystem?: string;
  installPath?: string;
  /** Jogo de demonstração da biblioteca inicial. */
  sample?: boolean;
  /** Data em que o jogo foi ocultado da biblioteca, sem apagar seus dados. */
  removedAt?: string;
}

/** Jogo vindo do scanner do Electron, antes de virar uma entrada completa. */
export type ScannedGame = Omit<
  Game,
  'favorite' | 'hoursPlayed' | 'playCount' | 'addedAt' | 'accent' | 'accent2' | 'description' | 'genre' | 'releaseYear'
> &
  Partial<Pick<Game, 'genre' | 'releaseYear' | 'description' | 'accent' | 'accent2'>>;

export interface ScanResult {
  games: ScannedGame[];
  errors: string[];
}

export interface CoverResult {
  url: string;
  thumb: string;
  source: 'steamgriddb' | 'libretro' | 'steam';
  width?: number;
  height?: number;
}

export interface CoverSearchResponse {
  results: CoverResult[];
  missingKey: boolean;
  errors: string[];
}

export interface GameMetadataResult {
  id: string;
  title: string;
  source: MetadataSourceId;
  platform?: Platform;
  platformLabel?: string;
  genre?: string;
  releaseYear?: number;
  description?: string;
  coverUrl?: string;
  steamAppId?: number;
}

export interface MetadataSearchResponse {
  results: GameMetadataResult[];
  missingKey: boolean;
  errors: string[];
}

export interface LaunchSpec {
  gameId: string;
  title: string;
  command: string;
  args?: string[];
  workingDir?: string;
  launchUrl?: string;
  source?: GameSourceId;
}

export interface LaunchResult {
  ok: boolean;
  tracked?: boolean;
  error?: string;
}

export interface GameExitEvent {
  gameId: string;
  tracked: boolean;
  durationSeconds: number;
  code: number | null;
  title?: string;
}

export interface AppSettings {
  theme: ThemeId;
  accent: string;
  language: Language;
  mode: LauncherMode;
  startRoute: StartRoute;
  coverSize: CoverSize;
  density: UiDensity;
  reduceMotion: boolean;
  ambientEffects: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  showHours: boolean;
  showClock: boolean;
  showBpHints: boolean;
  autoFullscreen: boolean;
  bpLayout: BigPictureLayout;
  bpBackdrop: string;
  screensaverEnabled: boolean;
  screensaverStyle: ScreensaverStyle;
  screensaverMinutes: number;
  metadataPriority: MetadataSourceId[];
  controllerLayout: ControllerLayout;
  buttonMap: ControllerButtonMap;
}
