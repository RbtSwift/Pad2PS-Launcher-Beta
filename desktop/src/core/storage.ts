import type { AppSettings, Language, LauncherMode } from '@/core/models';
import { DEFAULT_THEME_ID, isThemeId } from '@/core/themes';

const STORAGE_KEY = 'pad2ps.beta.state.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: DEFAULT_THEME_ID,
  language: 'pt-BR',
  mode: 'desktop',
};

function isLanguage(value: unknown): value is Language {
  return value === 'pt-BR' || value === 'en-US';
}

function isMode(value: unknown): value is LauncherMode {
  return value === 'desktop' || value === 'bigpicture';
}

export function loadSettings(): AppSettings {
  const settings: AppSettings = { ...DEFAULT_SETTINGS };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      const stored =
        parsed && typeof parsed === 'object' && 'settings' in parsed
          ? (parsed as { settings?: Partial<AppSettings> }).settings
          : undefined;
      if (stored) {
        if (isThemeId(stored.theme)) settings.theme = stored.theme;
        if (isLanguage(stored.language)) settings.language = stored.language;
        if (isMode(stored.mode)) settings.mode = stored.mode;
      }
    }
  } catch {
    // Dados inválidos: volta aos padrões.
  }

  if (typeof window !== 'undefined' && window.pad2ps?.startInBigPicture) {
    settings.mode = 'bigpicture';
  }

  return settings;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, settings }),
    );
  } catch {
    // Sem armazenamento disponível: ignora.
  }
}
