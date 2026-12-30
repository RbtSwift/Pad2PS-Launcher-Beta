export type LauncherMode = 'desktop' | 'bigpicture';

export type StartRoute = 'library' | 'favorites';

export type RouteId = StartRoute | 'settings';

export type Language = 'pt-BR' | 'en-US';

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
  accent: string;
  accent2: string;
  description: string;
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
  controllerLayout: ControllerLayout;
  buttonMap: ControllerButtonMap;
}
