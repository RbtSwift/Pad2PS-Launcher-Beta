import type {
  AppSettings,
  BigPictureLayout,
  ControllerButtonMap,
  ControllerLayout,
  CoverSize,
  CoverSource,
  Game,
  GameSource,
  GameSourceId,
  Language,
  LauncherMode,
  MetadataSourceId,
  Platform,
  ScreensaverStyle,
  StartRoute,
  UiDensity,
} from '@/core/models';
import { SAMPLE_GAMES } from '@/core/sampleGames';
import { accentsForTitle, makeId } from '@/core/library';
import { DEFAULT_THEME_ID, isThemeId } from '@/core/themes';

export const STORAGE_KEY = 'pad2ps.beta.state.v1';
export const LIBRARY_KEY = 'pad2ps.beta.library.v1';
const STATE_VERSION = 2;
const LIBRARY_VERSION = 1;

export interface LibraryState {
  folders: string[];
  games: Game[];
}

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
  bpLayout: 'cinema',
  bpBackdrop: '',
  screensaverEnabled: false,
  screensaverStyle: 'minimal',
  screensaverMinutes: 5,
  metadataPriority: ['steam', 'steamgriddb'],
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

function isBigPictureLayout(value: unknown): value is BigPictureLayout {
  return (
    value === 'cinema' ||
    value === 'shelves' ||
    value === 'tiles' ||
    value === 'compact' ||
    value === 'dock'
  );
}

function isScreensaverStyle(value: unknown): value is ScreensaverStyle {
  return value === 'minimal' || value === 'slideshow';
}

function normalizeMetadataPriority(value: unknown): MetadataSourceId[] {
  const allowed: MetadataSourceId[] = ['steam', 'steamgriddb'];
  if (!Array.isArray(value)) return [...DEFAULT_SETTINGS.metadataPriority];
  const priority: MetadataSourceId[] = [];
  for (const item of value) {
    if (typeof item === 'string' && allowed.some((source) => source === item) && !priority.includes(item as MetadataSourceId)) {
      priority.push(item as MetadataSourceId);
    }
  }
  for (const source of allowed) {
    if (!priority.includes(source)) priority.push(source);
  }
  return priority;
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
  if (isBigPictureLayout(raw.bpLayout)) settings.bpLayout = raw.bpLayout;
  if (typeof raw.bpBackdrop === 'string') settings.bpBackdrop = raw.bpBackdrop.trim().slice(0, 2048);
  if (typeof raw.screensaverEnabled === 'boolean') {
    settings.screensaverEnabled = raw.screensaverEnabled;
  }
  if (isScreensaverStyle(raw.screensaverStyle)) settings.screensaverStyle = raw.screensaverStyle;
  if ([1, 3, 5, 10, 15, 30].includes(Number(raw.screensaverMinutes))) {
    settings.screensaverMinutes = Number(raw.screensaverMinutes);
  }
  settings.metadataPriority = normalizeMetadataPriority(raw.metadataPriority);
  if (isControllerLayout(raw.controllerLayout)) {
    settings.controllerLayout = raw.controllerLayout;
  }
  settings.buttonMap = normalizeButtonMap(raw.buttonMap);

  return settings;
}

const PLATFORMS: Platform[] = ['Steam', 'Epic', 'GOG', 'Lutris', 'Emulador', 'Outro'];
const SOURCE_IDS: GameSourceId[] = ['steam', 'heroic', 'lutris', 'emulator', 'manual'];
const COVER_SOURCES: CoverSource[] = ['generated', 'steam', 'steamgriddb', 'libretro', 'manual'];

function isPlatform(value: unknown): value is Platform {
  return typeof value === 'string' && (PLATFORMS as string[]).includes(value);
}

function isSourceId(value: unknown): value is GameSourceId {
  return typeof value === 'string' && (SOURCE_IDS as string[]).includes(value);
}

function isCoverSource(value: unknown): value is CoverSource {
  return typeof value === 'string' && (COVER_SOURCES as string[]).includes(value);
}

function normalizeSource(value: unknown): GameSource | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (!isSourceId(raw.type) || typeof raw.id !== 'string' || !raw.id) return null;
  return {
    type: raw.type,
    id: raw.id,
    label: typeof raw.label === 'string' && raw.label ? raw.label : raw.type,
  };
}

interface NormalizeOrigin {
  type: GameSourceId;
  id: string;
  label: string;
}

/**
 * Valida e completa um jogo vindo da biblioteca local, do scanner,
 * de um jogo.json do Pad2PS 1.x ou de edição manual.
 */
export function normalizeGame(candidate: unknown, origin?: NormalizeOrigin): Game | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const raw = candidate as Record<string, unknown>;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : makeId('game');
  const source: GameSourceId = origin?.type ?? (isSourceId(raw.source) ? raw.source : 'manual');
  const platform: Platform = isPlatform(raw.platform)
    ? raw.platform
    : source === 'steam'
      ? 'Steam'
      : source === 'lutris'
        ? 'Lutris'
        : source === 'emulator'
          ? 'Emulador'
          : 'Outro';
  const platformLabel =
    typeof raw.platformLabel === 'string' && raw.platformLabel.trim()
      ? raw.platformLabel.trim()
      : platform;

  const colors = accentsForTitle(title);
  const hours =
    typeof raw.hoursPlayed === 'number' && Number.isFinite(raw.hoursPlayed) && raw.hoursPlayed >= 0
      ? raw.hoursPlayed
      : 0;
  const playCount =
    typeof raw.playCount === 'number' && Number.isFinite(raw.playCount) && raw.playCount >= 0
      ? Math.round(raw.playCount)
      : 0;
  const releaseYear =
    typeof raw.releaseYear === 'number' && Number.isFinite(raw.releaseYear) && raw.releaseYear > 0
      ? Math.round(raw.releaseYear)
      : 0;

  let command = typeof raw.command === 'string' ? raw.command.trim() : '';
  let launchUrl = typeof raw.launchUrl === 'string' && raw.launchUrl ? raw.launchUrl : undefined;
  let args: string[] = Array.isArray(raw.args)
    ? raw.args.filter((item): item is string => typeof item === 'string')
    : [];
  let steamAppId = typeof raw.steamAppId === 'number' && raw.steamAppId > 0 ? raw.steamAppId : undefined;

  // Compatibilidade com jogos do Pad2PS 1.x, que guardavam URLs de protocolo em `command`.
  const commandUrl = /^[a-z][a-z0-9+.-]*:\/\//i.exec(command)?.[0];
  if (commandUrl) {
    launchUrl = launchUrl ?? command;
    const steamMatch = /steam:\/\/rungameid\/(\d+)/i.exec(command);
    if (steamMatch) {
      steamAppId = steamAppId ?? Number(steamMatch[1]);
      command = 'steam';
      if (args.length === 0) args = ['-applaunch', steamMatch[1]];
    } else {
      command = '';
    }
  }

  let coverUrl = typeof raw.coverUrl === 'string' && raw.coverUrl.trim() ? raw.coverUrl.trim() : undefined;
  if (steamAppId && !coverUrl) {
    coverUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${steamAppId}/library_600x900.jpg`;
  }
  const coverSource: CoverSource | undefined = coverUrl
    ? isCoverSource(raw.coverSource)
      ? raw.coverSource
      : /steamstatic\.com/i.test(coverUrl)
        ? 'steam'
        : 'manual'
    : undefined;

  const sources: GameSource[] = Array.isArray(raw.sources)
    ? raw.sources.map(normalizeSource).filter((item): item is GameSource => item !== null)
    : [];
  const fallbackSource: GameSource = origin
    ? { ...origin }
    : { type: source, id: id, label: platformLabel };
  if (!sources.some((item) => item.type === fallbackSource.type && item.id === fallbackSource.id)) {
    sources.unshift(fallbackSource);
  }

  const lastPlayed =
    typeof raw.lastPlayed === 'string' && raw.lastPlayed.trim() ? raw.lastPlayed.trim() : undefined;

  return {
    id,
    title,
    platform,
    platformLabel,
    genre: typeof raw.genre === 'string' ? raw.genre : '',
    releaseYear,
    favorite: Boolean(raw.favorite),
    hoursPlayed: hours,
    lastPlayed,
    playCount,
    addedAt:
      typeof raw.addedAt === 'string' && raw.addedAt ? raw.addedAt : new Date().toISOString(),
    accent: isHexColor(raw.accent) ? raw.accent : colors.accent,
    accent2: isHexColor(raw.accent2) ? raw.accent2 : colors.accent2,
    description: typeof raw.description === 'string' ? raw.description : '',
    source,
    sources,
    command,
    args,
    workingDir:
      typeof raw.workingDir === 'string' && raw.workingDir.trim() ? raw.workingDir.trim() : undefined,
    launchUrl,
    coverUrl,
    coverSource,
    steamAppId,
    consoleSystem:
      typeof raw.consoleSystem === 'string' && raw.consoleSystem.trim()
        ? raw.consoleSystem.trim()
        : undefined,
    installPath:
      typeof raw.installPath === 'string' && raw.installPath.trim()
        ? raw.installPath.trim()
        : undefined,
    sample: Boolean(raw.sample),
    removedAt:
      typeof raw.removedAt === 'string' && raw.removedAt.trim()
        ? raw.removedAt.trim()
        : undefined,
  };
}

export function seedLibrary(): LibraryState {
  return {
    folders: [],
    games: SAMPLE_GAMES.map((game) => ({ ...game, sources: game.sources.map((source) => ({ ...source })) })),
  };
}

export function loadLibrary(): LibraryState {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return seedLibrary();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return seedLibrary();
    const data = parsed as { folders?: unknown; games?: unknown };
    const folders = Array.isArray(data.folders)
      ? data.folders.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [];
    const games = Array.isArray(data.games)
      ? data.games.map((item) => normalizeGame(item)).filter((item): item is Game => item !== null)
      : [];
    return { folders, games };
  } catch {
    return seedLibrary();
  }
}

export function saveLibrary(state: LibraryState): void {
  try {
    localStorage.setItem(
      LIBRARY_KEY,
      JSON.stringify({ version: LIBRARY_VERSION, folders: state.folders, games: state.games }),
    );
  } catch {
    // Sem armazenamento disponível: ignora.
  }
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
