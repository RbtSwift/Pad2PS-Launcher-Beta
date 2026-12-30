export type LauncherMode = 'desktop' | 'bigpicture';

export type RouteId = 'library' | 'favorites';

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
  language: Language;
  mode: LauncherMode;
}
