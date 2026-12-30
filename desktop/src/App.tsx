import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppSettings, Game, RouteId } from '@/core/models';
import { SAMPLE_GAMES } from '@/core/sampleGames';
import { loadSettings, saveSettings } from '@/core/storage';
import { translate, type MessageKey } from '@/app/i18n';
import { useSpatialNavigation } from '@/app/useSpatialNavigation';
import { DesktopShell } from '@/modes/desktop/DesktopShell';
import { BigPictureShell } from '@/modes/bigpicture/BigPictureShell';
import { GamePreviewModal } from '@/ui/GamePreviewModal';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [route, setRoute] = useState<RouteId>('library');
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

  // Persistência e tema.
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.language;
  }, [settings]);

  const toggleMode = useCallback(() => {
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
    const isBigPicture = settings.mode === 'bigpicture';
    window.pad2ps?.setFullscreen(isBigPicture);

    if (isBigPicture) {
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
  }, [settings.mode]);

  // Navegação por controle (sempre) e teclado/setas (Big Picture).
  useSpatialNavigation({
    keyboard: settings.mode === 'bigpicture',
    scopeSelector: previewGame ? '[data-spatial-modal]' : '[data-spatial]',
    onBack: closePreview,
    onGuide: toggleMode,
  });

  const isBigPicture = settings.mode === 'bigpicture';

  return (
    <div className="h-screen w-screen overflow-hidden">
      {isBigPicture ? (
        <BigPictureShell
          games={visibleGames}
          selectedGame={selectedGame}
          route={route}
          mode={settings.mode}
          language={settings.language}
          t={t}
          onRouteChange={handleRouteChange}
          onSelectGame={handleSelectGame}
          onOpenGame={handleOpenGame}
          onToggleMode={toggleMode}
        />
      ) : (
        <DesktopShell
          games={visibleGames}
          selectedGame={selectedGame}
          route={route}
          mode={settings.mode}
          language={settings.language}
          t={t}
          onRouteChange={handleRouteChange}
          onSelectGame={handleSelectGame}
          onOpenGame={handleOpenGame}
          onToggleMode={toggleMode}
          onToggleLanguage={toggleLanguage}
        />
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
