import type {
  AppSettings,
  ControllerButtonMap,
  ControllerLayout,
  CoverSize,
  Language,
  LauncherMode,
  StartRoute,
  UiDensity,
} from '@/core/models';
import { DEFAULT_THEME_ID, isThemeId } from '@/core/themes';

export const STORAGE_KEY = 'pad2ps.beta.state.v1';
const STATE_VERSION = 2;

export const DEFAULT_BUTTON_MAP: ControllerButtonMap = {
  confirm: 0,
  back: 1,
  guide: 16,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: DEFAULT_THEME_ID,
  accent: '',
  language: 'pt-BR',
  mode: 'desktop',
  startRoute: 'library',
  coverSize: 'medium',
  density: 'comfortable',
  reduceMotion: false,
  ambientEffects: true,
  soundEnabled: true,
  soundVolume: 0.5,
  showHours: true,
  showClock: true,
  showBpHints: true,
  autoFullscreen: true,
  controllerLayout: 'auto',
  buttonMap: { ...DEFAULT_BUTTON_MAP },
};

function isLanguage(value: unknown): value is Language {
  return value === 'pt-BR' || value === 'en-US';
}

function isMode(value: unknown): value is LauncherMode {
  return value === 'desktop' || value === 'bigpicture';
}

function isStartRoute(value: unknown): value is StartRoute {
  return value === 'library' || value === 'favorites';
}

function isCoverSize(value: unknown): value is CoverSize {
  return value === 'small' || value === 'medium' || value === 'large';
}

function isDensity(value: unknown): value is UiDensity {
  return value === 'comfortable' || value === 'compact';
}

function isControllerLayout(value: unknown): value is ControllerLayout {
  return (
    value === 'auto' ||
    value === 'playstation' ||
    value === 'xbox' ||
    value === 'nintendo'
  );
}

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

function normalizeButtonMap(value: unknown): ControllerButtonMap {
  if (!value || typeof value !== 'object') return { ...DEFAULT_BUTTON_MAP };
  const raw = value as Partial<ControllerButtonMap>;
  const clamp = (input: unknown, fallback: number) => {
    if (typeof input !== 'number' || !Number.isFinite(input)) return fallback;
    const rounded = Math.round(input);
    return rounded >= 0 && rounded <= 20 ? rounded : fallback;
  };
  return {
    confirm: clamp(raw.confirm, DEFAULT_BUTTON_MAP.confirm),
    back: clamp(raw.back, DEFAULT_BUTTON_MAP.back),
    guide: clamp(raw.guide, DEFAULT_BUTTON_MAP.guide),
  };
}

/** Valida e completa um objeto de configurações parcial com os padrões. */
export function normalizeSettings(candidate: unknown): AppSettings {
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    buttonMap: { ...DEFAULT_SETTINGS.buttonMap },
  };

  if (!candidate || typeof candidate !== 'object') return settings;
  const raw = candidate as Partial<AppSettings>;

  if (isThemeId(raw.theme)) settings.theme = raw.theme;
  if (isHexColor(raw.accent)) settings.accent = raw.accent;
  if (isLanguage(raw.language)) settings.language = raw.language;
  if (isMode(raw.mode)) settings.mode = raw.mode;
  if (isStartRoute(raw.startRoute)) settings.startRoute = raw.startRoute;
  if (isCoverSize(raw.coverSize)) settings.coverSize = raw.coverSize;
  if (isDensity(raw.density)) settings.density = raw.density;
  if (typeof raw.reduceMotion === 'boolean') settings.reduceMotion = raw.reduceMotion;
  if (typeof raw.ambientEffects === 'boolean') settings.ambientEffects = raw.ambientEffects;
  if (typeof raw.soundEnabled === 'boolean') settings.soundEnabled = raw.soundEnabled;
  if (
    typeof raw.soundVolume === 'number' &&
    Number.isFinite(raw.soundVolume) &&
    raw.soundVolume >= 0 &&
    raw.soundVolume <= 1
  ) {
    settings.soundVolume = raw.soundVolume;
  }
  if (typeof raw.showHours === 'boolean') settings.showHours = raw.showHours;
  if (typeof raw.showClock === 'boolean') settings.showClock = raw.showClock;
  if (typeof raw.showBpHints === 'boolean') settings.showBpHints = raw.showBpHints;
  if (typeof raw.autoFullscreen === 'boolean') settings.autoFullscreen = raw.autoFullscreen;
  if (isControllerLayout(raw.controllerLayout)) {
    settings.controllerLayout = raw.controllerLayout;
  }
  settings.buttonMap = normalizeButtonMap(raw.buttonMap);

  return settings;
}

export function loadSettings(): AppSettings {
  let stored: unknown;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && 'settings' in parsed) {
        stored = (parsed as { settings?: unknown }).settings;
      }
    }
  } catch {
    // Dados inválidos: volta aos padrões.
  }

  const settings = normalizeSettings(stored);

  if (typeof window !== 'undefined' && window.pad2ps?.startInBigPicture) {
    settings.mode = 'bigpicture';
  }

  return settings;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STATE_VERSION, settings }),
    );
  } catch {
    // Sem armazenamento disponível: ignora.
  }
}
