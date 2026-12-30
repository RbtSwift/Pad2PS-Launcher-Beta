import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppSettings, Game, RouteId } from '@/core/models';
import { SAMPLE_GAMES } from '@/core/sampleGames';
import {
  DEFAULT_SETTINGS,
  isHexColor,
  loadSettings,
  saveSettings,
} from '@/core/storage';
import { translate, type MessageKey } from '@/app/i18n';
import { useSpatialNavigation } from '@/app/useSpatialNavigation';
import { soundEngine } from '@/services/sound';
import { DesktopShell } from '@/modes/desktop/DesktopShell';
import { BigPictureShell } from '@/modes/bigpicture/BigPictureShell';
import { GamePreviewModal } from '@/ui/GamePreviewModal';

function hexToRgbString(hex: string): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export default function App() {
  const [initialSettings] = useState<AppSettings>(() => loadSettings());
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [route, setRoute] = useState<RouteId>(() => initialSettings.startRoute);
  const [selectedGameId, setSelectedGameId] = useState(SAMPLE_GAMES[0].id);
  const [previewGame, setPreviewGame] = useState<Game | null>(null);

  const t = useCallback(
    (key: MessageKey) => translate(settings.language, key),
    [settings.language],
  );

  const visibleGames = useMemo(
    () => (route === 'favorites' ? SAMPLE_GAMES.filter((game) => game.favorite) : SAMPLE_GAMES),
    [route],
  );

  const selectedGame = useMemo(
    () => SAMPLE_GAMES.find((game) => game.id === selectedGameId) ?? SAMPLE_GAMES[0],
    [selectedGameId],
  );

  // Persistência, tema, preferências visuais e sons.
  useEffect(() => {
    saveSettings(settings);

    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.lang = settings.language;
    root.dataset.coverSize = settings.coverSize;
    root.dataset.density = settings.density;
    root.dataset.reduceMotion = String(settings.reduceMotion);
    root.dataset.ambient = String(settings.ambientEffects);

    if (isHexColor(settings.accent)) {
      root.style.setProperty('--accent', settings.accent);
      root.style.setProperty('--accent-rgb', hexToRgbString(settings.accent));
    } else {
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-rgb');
    }

    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setVolume(settings.soundVolume);
  }, [settings]);

  const toggleMode = useCallback(() => {
    soundEngine.play('toggle');
    setSettings((previous) => ({
      ...previous,
      mode: previous.mode === 'desktop' ? 'bigpicture' : 'desktop',
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setSettings((previous) => ({
      ...previous,
      language: previous.language === 'pt-BR' ? 'en-US' : 'pt-BR',
    }));
  }, []);

  const handleSettingsChange = useCallback((next: AppSettings) => {
    setSettings(next);
  }, []);

  const handleResetSettings = useCallback(() => {
    setSettings((previous) => ({
      ...DEFAULT_SETTINGS,
      buttonMap: { ...DEFAULT_SETTINGS.buttonMap },
      mode: previous.mode,
    }));
  }, []);

  const handleImportSettings = useCallback((next: AppSettings) => {
    setSettings((previous) => ({
      ...next,
      buttonMap: { ...next.buttonMap },
      mode: previous.mode,
    }));
  }, []);

  const handleRouteChange = useCallback(
    (nextRoute: RouteId) => {
      setRoute(nextRoute);
      if (nextRoute === 'favorites') {
        const favorites = SAMPLE_GAMES.filter((game) => game.favorite);
        if (favorites.length > 0 && !favorites.some((game) => game.id === selectedGameId)) {
          setSelectedGameId(favorites[0].id);
        }
      }
    },
    [selectedGameId],
  );

  const handleSelectGame = useCallback((id: string) => {
    setSelectedGameId(id);
  }, []);

  const handleOpenGame = useCallback((game: Game) => {
    setSelectedGameId(game.id);
    setPreviewGame(game);
  }, []);

  const closePreview = useCallback(() => setPreviewGame(null), []);

  // Atalho Ctrl+Shift+B alterna entre Desktop e Big Picture.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        toggleMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleMode]);

  // Tela cheia no Big Picture (Electron e navegador como fallback).
  useEffect(() => {
    const shouldFullscreen =
      settings.mode === 'bigpicture' && settings.autoFullscreen;
    window.pad2ps?.setFullscreen(shouldFullscreen);

    if (shouldFullscreen) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {
          // Sem gesto do usuário ou sem suporte: o layout de tela cheia continua.
        });
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {
        // Ignora falha ao sair da tela cheia.
      });
    }
  }, [settings.mode, settings.autoFullscreen]);

  // Navegação por controle (sempre) e teclado/setas (Big Picture).
  useSpatialNavigation({
    keyboard: settings.mode === 'bigpicture',
    scopeSelector: previewGame ? '[data-spatial-modal]' : '[data-spatial]',
    buttonMap: settings.buttonMap,
    onBack: closePreview,
    onGuide: toggleMode,
  });

  const isBigPicture = settings.mode === 'bigpicture';

  const sharedProps = {
    games: visibleGames,
    selectedGame,
    route,
    settings,
    t,
    onRouteChange: handleRouteChange,
    onSelectGame: handleSelectGame,
    onOpenGame: handleOpenGame,
    onToggleMode: toggleMode,
    onSettingsChange: handleSettingsChange,
    onResetSettings: handleResetSettings,
    onImportSettings: handleImportSettings,
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      {isBigPicture ? (
        <BigPictureShell {...sharedProps} />
      ) : (
        <DesktopShell {...sharedProps} onToggleLanguage={toggleLanguage} />
      )}

      {previewGame && (
        <GamePreviewModal
          game={previewGame}
          t={t}
          language={settings.language}
          onClose={closePreview}
        />
      )}
    </div>
  );
}
