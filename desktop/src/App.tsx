import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppSettings, Game, LibraryView, RouteId } from '@/core/models';
import {
  applySession,
  filterAndSortGames,
  formatDuration,
  mergeImportedGames,
  mergeScannedGames,
  type SmartCollection,
  type LibrarySort,
  type SourceFilter,
} from '@/core/library';
import {
  DEFAULT_SETTINGS,
  isHexColor,
  loadLibrary,
  loadSettings,
  normalizeGame,
  saveLibrary,
  saveSettings,
} from '@/core/storage';
import { translate, type MessageKey } from '@/app/i18n';
import { useSpatialNavigation } from '@/app/useSpatialNavigation';
import { soundEngine } from '@/services/sound';
import { DesktopShell } from '@/modes/desktop/DesktopShell';
import { BigPictureShell } from '@/modes/bigpicture/BigPictureShell';
import type { ImportSummary, ScanSummary } from '@/modes/types';
import { GamePage } from '@/features/library/GamePage';
import { GameFormModal } from '@/features/library/GameFormModal';
import { CommandPalette } from '@/features/library/CommandPalette';
import { LaunchOverlay, type LaunchState } from '@/features/library/LaunchOverlay';
import { BigPictureKeyboard } from '@/ui/BigPictureKeyboard';
import { ToastStack } from '@/ui/ToastStack';

function hexToRgbString(hex: string): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

interface Toast {
  id: number;
  text: string;
  kind: 'info' | 'success' | 'error';
}

export default function App() {
  const [initialSettings] = useState<AppSettings>(() => loadSettings());
  const [initialLibrary] = useState(() => loadLibrary());
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [route, setRoute] = useState<RouteId>(() => initialSettings.startRoute);
  const [games, setGames] = useState<Game[]>(initialLibrary.games);
  const [folders, setFolders] = useState<string[]>(initialLibrary.folders);
  const [selectedGameId, setSelectedGameId] = useState<string>(
    () =>
      initialLibrary.games.find((game) => game.favorite)?.id ??
      initialLibrary.games[0]?.id ??
      '',
  );
  const [previewGameId, setPreviewGameId] = useState<string | null>(null);
  const [formState, setFormState] = useState<{ game: Game | null } | null>(null);
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [sort, setSort] = useState<LibrarySort>('title');
  const [collection, setCollection] = useState<SmartCollection>('all');
  const [platformFilter, setPlatformFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [view, setView] = useState<LibraryView>('grid');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [launch, setLaunch] = useState<LaunchState | null>(null);
  const [stopping, setStopping] = useState(false);
  const [activeTextInput, setActiveTextInput] = useState<
    HTMLInputElement | HTMLTextAreaElement | null
  >(null);
  const activeTextInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [screensaverActive, setScreensaverActive] = useState(false);
  const screensaverActiveRef = useRef(false);
  const lastInputAtRef = useRef(Date.now());

  const gamesRef = useRef(games);
  gamesRef.current = games;
  const toastCounter = useRef(0);

  const closeBigPictureKeyboard = useCallback(() => {
    activeTextInputRef.current?.removeAttribute('data-bp-text-active');
    activeTextInputRef.current = null;
    setActiveTextInput(null);
  }, []);

  const handleUserActivity = useCallback(() => {
    lastInputAtRef.current = Date.now();
    if (screensaverActiveRef.current) {
      screensaverActiveRef.current = false;
      setScreensaverActive(false);
      closeBigPictureKeyboard();
      return true;
    }
    return false;
  }, [closeBigPictureKeyboard]);

  const t = useCallback(
    (key: MessageKey) => translate(settings.language, key),
    [settings.language],
  );
  const tRef = useRef(t);
  tRef.current = t;

  const pushToast = useCallback((text: string, kind: Toast['kind'] = 'info') => {
    toastCounter.current += 1;
    const id = toastCounter.current;
    setToasts((previous) => [...previous.slice(-2), { id, text, kind }]);
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((item) => item.id !== id));
    }, 5200);
  }, []);

  const activeGames = useMemo(() => games.filter((game) => !game.removedAt), [games]);
  const removedGames = useMemo(
    () =>
      games
        .filter((game) => Boolean(game.removedAt))
        .sort((a, b) => Date.parse(b.removedAt ?? '') - Date.parse(a.removedAt ?? '')),
    [games],
  );
  const platformOptions = useMemo(
    () =>
      Array.from(new Set(activeGames.map((game) => game.platformLabel).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, settings.language),
      ),
    [activeGames, settings.language],
  );
  const genreOptions = useMemo(
    () =>
      Array.from(new Set(activeGames.map((game) => game.genre.trim()).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, settings.language),
      ),
    [activeGames, settings.language],
  );

  const filteredGames = useMemo(
    () =>
      filterAndSortGames(activeGames, {
        search: query,
        source: sourceFilter,
        favoritesOnly: route === 'favorites',
        collection,
        platform: platformFilter,
        genre: genreFilter,
        sort,
        language: settings.language,
      }),
    [
      activeGames,
      query,
      sourceFilter,
      route,
      collection,
      platformFilter,
      genreFilter,
      sort,
      settings.language,
    ],
  );

  const selectedGame = useMemo(
    () =>
      filteredGames.find((game) => game.id === selectedGameId) ?? filteredGames[0] ?? null,
    [filteredGames, selectedGameId],
  );

  const previewGame = useMemo(
    () => (previewGameId ? games.find((game) => game.id === previewGameId) ?? null : null),
    [games, previewGameId],
  );

  // Persistência das configurações, tema, preferências visuais e sons.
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

  // Persistência da biblioteca.
  useEffect(() => {
    saveLibrary({ folders, games });
  }, [folders, games]);

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement &&
        ['text', 'search', 'url', 'number', 'email', 'tel', 'password'].includes(target.type)
      ) {
        if (activeTextInputRef.current !== target) {
          activeTextInputRef.current?.removeAttribute('data-bp-text-active');
          target.setAttribute('data-bp-text-active', 'true');
          activeTextInputRef.current = target;
          setActiveTextInput(target);
        }
        return;
      }
      if (target instanceof HTMLTextAreaElement) {
        if (activeTextInputRef.current !== target) {
          activeTextInputRef.current?.removeAttribute('data-bp-text-active');
          target.setAttribute('data-bp-text-active', 'true');
          activeTextInputRef.current = target;
          setActiveTextInput(target);
        }
        return;
      }
      if (target instanceof HTMLElement && target.closest('[data-bigpicture-keyboard="true"]')) {
        return;
      }
      closeBigPictureKeyboard();
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [closeBigPictureKeyboard]);

  useEffect(() => {
    const onPointerActivity = () => {
      handleUserActivity();
    };
    window.addEventListener('pointermove', onPointerActivity);
    window.addEventListener('pointerdown', onPointerActivity);
    window.addEventListener('wheel', onPointerActivity);
    window.addEventListener('touchstart', onPointerActivity);
    return () => {
      window.removeEventListener('pointermove', onPointerActivity);
      window.removeEventListener('pointerdown', onPointerActivity);
      window.removeEventListener('wheel', onPointerActivity);
      window.removeEventListener('touchstart', onPointerActivity);
    };
  }, [handleUserActivity]);

  useEffect(() => {
    if (settings.mode !== 'bigpicture' || !settings.screensaverEnabled) {
      screensaverActiveRef.current = false;
      setScreensaverActive(false);
      return;
    }

    lastInputAtRef.current = Date.now();
    const timer = window.setInterval(() => {
      if (
        !screensaverActiveRef.current &&
        Date.now() - lastInputAtRef.current >= settings.screensaverMinutes * 60_000
      ) {
        screensaverActiveRef.current = true;
        setScreensaverActive(true);
        closeBigPictureKeyboard();
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [
    closeBigPictureKeyboard,
    settings.mode,
    settings.screensaverEnabled,
    settings.screensaverMinutes,
  ]);

  const toggleMode = useCallback(() => {
    soundEngine.play('toggle');
    setSettings((previous) => ({
      ...previous,
      mode: previous.mode === 'desktop' ? 'bigpicture' : 'desktop',
    }));
    if (settings.mode === 'bigpicture') closeBigPictureKeyboard();
  }, [closeBigPictureKeyboard, settings.mode]);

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
        const favorites = gamesRef.current.filter((game) => game.favorite && !game.removedAt);
        const current = gamesRef.current.find((game) => game.id === selectedGameId);
        if (favorites.length > 0 && (!current || !current.favorite)) {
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
    setPreviewGameId(game.id);
  }, []);

  const closePreview = useCallback(() => setPreviewGameId(null), []);

  const updateGame = useCallback((next: Game) => {
    setGames((previous) => previous.map((game) => (game.id === next.id ? next : game)));
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    setGames((previous) =>
      previous.map((game) =>
        game.id === id ? { ...game, favorite: !game.favorite } : game,
      ),
    );
  }, []);

  const handleSaveGame = useCallback(
    (next: Game, isNew: boolean) => {
      closeBigPictureKeyboard();
      if (isNew) {
        setGames((previous) => [next, ...previous]);
      } else {
        updateGame(next);
      }
      setSelectedGameId(next.id);
      setFormState(null);
      pushToast(tRef.current(isNew ? 'game.added' : 'game.saved'), 'success');
    },
    [closeBigPictureKeyboard, pushToast, updateGame],
  );

  const handleRemoveGame = useCallback(
    (id: string) => {
      const removedAt = new Date().toISOString();
      const remaining = gamesRef.current.filter((game) => game.id !== id && !game.removedAt);
      setGames((previous) =>
        previous.map((game) => (game.id === id ? { ...game, removedAt } : game)),
      );
      if (selectedGameId === id) {
        setSelectedGameId(remaining[0]?.id ?? '');
      }
      if (previewGameId === id) setPreviewGameId(null);
      pushToast(tRef.current('game.removed'), 'info');
    },
    [previewGameId, pushToast, selectedGameId],
  );

  const handleRestoreGame = useCallback((id: string) => {
    setGames((previous) =>
      previous.map((game) => {
        if (game.id !== id) return game;
        const { removedAt: _removedAt, ...restored } = game;
        return restored;
      }),
    );
  }, []);

  const handleCollectionChange = useCallback((next: SmartCollection) => {
    setCollection(next);
    if (next === 'recent') setSort('recent');
  }, []);

  const handleFoldersChange = useCallback((next: string[]) => {
    setFolders(Array.from(new Set(next.map((item) => item.trim()).filter(Boolean))));
  }, []);

  const runScan = useCallback(async (): Promise<ScanSummary> => {
    const empty: ScanSummary = { ok: false, total: 0, added: 0, updated: 0, errors: [] };
    if (!window.pad2ps?.scanLibrary) {
      const text = tRef.current('library.scanner.desktopOnly');
      pushToast(text, 'error');
      return { ...empty, messageKey: 'library.scanner.desktopOnly' };
    }
    if (scanning) return empty;
    setScanning(true);
    try {
      const result = await window.pad2ps.scanLibrary(folders);
      const incoming = Array.isArray(result?.games) ? result.games : [];
      const merged = mergeScannedGames(gamesRef.current, incoming);
      setGames(merged.games);
      const summary: ScanSummary = {
        ok: true,
        total: incoming.length,
        added: merged.added,
        updated: merged.updated,
        errors: Array.isArray(result?.errors) ? result.errors : [],
      };
      pushToast(
        tRef
          .current('library.scanner.result')
          .replace('{total}', String(summary.total))
          .replace('{added}', String(summary.added))
          .replace('{updated}', String(summary.updated)),
        'success',
      );
      return summary;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      pushToast(message || tRef.current('game.launchError'), 'error');
      return { ...empty, errors: [message] };
    } finally {
      setScanning(false);
    }
  }, [folders, pushToast, scanning]);

  const handleScanClick = useCallback(() => {
    void runScan();
  }, [runScan]);

  const importPad2ps = useCallback((raw: unknown): ImportSummary => {
    const list = Array.isArray(raw)
      ? raw
      : raw && typeof raw === 'object' && Array.isArray((raw as { games?: unknown }).games)
        ? ((raw as { games: unknown[] }).games)
        : null;
    if (!list) {
      return { ok: false, total: 0, added: 0, updated: 0, messageKey: 'library.scanner.importError' };
    }
    const imported: Game[] = [];
    list.forEach((item, index) => {
      if (!item || typeof item !== 'object') return;
      const record = item as Record<string, unknown>;
      const baseId = typeof record.id === 'string' && record.id ? record.id : record.title;
      const normalized = normalizeGame(item, {
        type: 'manual',
        id: `pad2ps1:${String(baseId ?? index)}:${index}`,
        label: 'Pad2PS 1.x',
      });
      if (normalized) imported.push(normalized);
    });
    if (imported.length === 0) {
      return { ok: false, total: 0, added: 0, updated: 0, messageKey: 'library.scanner.importEmpty' };
    }
    const merged = mergeImportedGames(gamesRef.current, imported);
    setGames(merged.games);
    return {
      ok: true,
      total: imported.length,
      added: merged.added,
      updated: merged.updated,
    };
  }, []);

  // Sessões de jogo: o processo principal avisa quando o jogo fecha.
  useEffect(() => {
    if (!window.pad2ps?.onGameExit) return;
    const unsubscribe = window.pad2ps.onGameExit((payload) => {
      const now = new Date().toISOString();
      setGames((previous) =>
        previous.map((game) =>
          game.id === payload.gameId
            ? applySession(game, payload.tracked ? payload.durationSeconds : 0, now)
            : game,
        ),
      );
      setLaunch((previous) =>
        previous && previous.gameId === payload.gameId ? null : previous,
      );
      setStopping(false);
      if (payload.tracked) {
        pushToast(
          tRef
            .current('session.saved')
            .replace('{time}', formatDuration(payload.durationSeconds)),
          'success',
        );
      } else {
        pushToast(tRef.current('session.handoff'), 'info');
      }
    });
    return unsubscribe;
  }, [pushToast]);

  const handleLaunch = useCallback(
    async (game: Game) => {
      if (launch) {
        pushToast(tRef.current('game.alreadyRunning'), 'error');
        return;
      }
      const hasLaunch = Boolean(game.command.trim() || game.launchUrl);
      if (!hasLaunch) {
        pushToast(tRef.current('game.noCommand'), 'error');
        return;
      }
      if (!window.pad2ps?.launchGame) {
        pushToast(tRef.current('game.desktopOnly'), 'error');
        return;
      }
      const startedAt = Date.now();
      setStopping(false);
      setLaunch({
        gameId: game.id,
        title: game.title,
        startedAt,
        tracked: false,
        visible: true,
        status: 'starting',
      });
      try {
        const result = await window.pad2ps.launchGame({
          gameId: game.id,
          title: game.title,
          command: game.command,
          args: game.args,
          workingDir: game.workingDir,
          launchUrl: game.launchUrl,
          source: game.source,
        });
        if (!result.ok) {
          setLaunch(null);
          pushToast(result.error || tRef.current('game.launchError'), 'error');
          soundEngine.play('back');
          return;
        }
        if (result.tracked) {
          setLaunch((previous) =>
            previous && previous.gameId === game.id
              ? { ...previous, tracked: true, status: 'running', startedAt: Date.now() }
              : previous,
          );
          return;
        }
        const now = new Date().toISOString();
        setGames((previous) =>
          previous.map((item) =>
            item.id === game.id ? applySession(item, 0, now) : item,
          ),
        );
        setLaunch((previous) =>
          previous && previous.gameId === game.id
            ? { ...previous, tracked: false, status: 'handoff' }
            : previous,
        );
        pushToast(tRef.current('session.handoff'), 'info');
      } catch {
        setLaunch(null);
        pushToast(tRef.current('game.launchError'), 'error');
      }
    },
    [launch, pushToast],
  );

  const handleHideLaunch = useCallback(() => {
    setLaunch((previous) => {
      if (!previous) return previous;
      // Handoff não tem processo rastreado: ao fechar o aviso, libera novos lançamentos.
      if (previous.status === 'handoff') return null;
      return { ...previous, visible: false };
    });
  }, []);

  const handleStopLaunch = useCallback(async () => {
    if (!launch || !window.pad2ps?.stopGame) return;
    setStopping(true);
    const result = await window.pad2ps.stopGame(launch.gameId);
    if (!result.ok) {
      setStopping(false);
      pushToast(result.error || tRef.current('game.launchError'), 'error');
    }
  }, [launch, pushToast]);

  // Atalho Ctrl+Shift+B alterna entre Desktop e Big Picture.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (handleUserActivity()) return;
        if (!formState && !previewGameId && !launch?.visible) {
          setCommandPaletteOpen((open) => !open);
        }
        return;
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        if (handleUserActivity()) return;
        toggleMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formState, handleUserActivity, launch?.visible, previewGameId, toggleMode]);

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

  const handleBack = useCallback(() => {
    if (settings.mode === 'bigpicture' && activeTextInputRef.current) {
      closeBigPictureKeyboard();
      return;
    }
    if (commandPaletteOpen) {
      setCommandPaletteOpen(false);
      return;
    }
    if (formState) {
      setFormState(null);
      return;
    }
    if (launch?.visible) {
      handleHideLaunch();
      return;
    }
    if (previewGameId) closePreview();
  }, [
    closeBigPictureKeyboard,
    closePreview,
    commandPaletteOpen,
    formState,
    handleHideLaunch,
    launch,
    previewGameId,
    settings.mode,
  ]);

  const isBigPicture = settings.mode === 'bigpicture';
  const keyboardOpen = Boolean(
    isBigPicture && !screensaverActive && activeTextInput?.isConnected,
  );
  const keyboardScope = '[data-bp-text-active="true"], [data-spatial-keyboard="true"]';
  const scopeSelector = commandPaletteOpen
    ? keyboardOpen
      ? keyboardScope
      : '[data-spatial-modal]'
    : keyboardOpen
    ? keyboardScope
    : formState
      ? '[data-spatial-form]'
      : launch?.visible
        ? '[data-spatial-launch]'
        : previewGame
          ? '[data-spatial-modal]'
          : '[data-spatial]';

  // Navegação por controle (sempre) e teclado/setas (Big Picture).
  useSpatialNavigation({
    keyboard: isBigPicture,
    scopeSelector,
    buttonMap: settings.buttonMap,
    onBack: handleBack,
    onGuide: toggleMode,
    onActivity: handleUserActivity,
  });

  const sharedProps = {
    games: filteredGames,
    libraryCount: activeGames.length,
    selectedGame,
    route,
    settings,
    t,
    query,
    onQueryChange: setQuery,
    sourceFilter,
    onSourceFilterChange: setSourceFilter,
    collection,
    onCollectionChange: handleCollectionChange,
    platformFilter,
    onPlatformFilterChange: setPlatformFilter,
    platformOptions,
    genreFilter,
    onGenreFilterChange: setGenreFilter,
    genreOptions,
    view,
    onViewChange: setView,
    sort,
    onSortChange: setSort,
    scanning,
    onScan: handleScanClick,
    onAddGame: () => setFormState({ game: null }),
    onRouteChange: handleRouteChange,
    onSelectGame: handleSelectGame,
    onOpenGame: handleOpenGame,
    onToggleMode: toggleMode,
    onSettingsChange: handleSettingsChange,
    onResetSettings: handleResetSettings,
    onImportSettings: handleImportSettings,
    folders,
    onFoldersChange: handleFoldersChange,
    onImportPad2ps: importPad2ps,
    removedGames,
    onRestoreGame: handleRestoreGame,
    onOpenCommandPalette: () => setCommandPaletteOpen(true),
    onScanAsync: runScan,
    screensaverActive,
    onScreensaverWake: handleUserActivity,
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      {isBigPicture ? (
        <BigPictureShell {...sharedProps} />
      ) : (
        <DesktopShell {...sharedProps} onToggleLanguage={toggleLanguage} />
      )}

      {commandPaletteOpen && (
        <CommandPalette
          games={activeGames}
          settings={settings}
          t={t}
          onClose={() => setCommandPaletteOpen(false)}
          onRouteChange={handleRouteChange}
          onOpenGame={(game) => {
            setQuery('');
            setSourceFilter('all');
            setCollection('all');
            setPlatformFilter('');
            setGenreFilter('');
            handleOpenGame(game);
          }}
          onSettingsChange={handleSettingsChange}
        />
      )}

      {keyboardOpen && activeTextInput && (
        <BigPictureKeyboard
          activeInput={activeTextInput}
          t={t}
          onClose={closeBigPictureKeyboard}
        />
      )}

      {previewGame && (
        <GamePage
          game={previewGame}
          t={t}
          language={settings.language}
          onClose={closePreview}
          onEdit={(game) => setFormState({ game })}
          onUpdate={updateGame}
          onRemove={handleRemoveGame}
          onPlay={handleLaunch}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {formState && (
        <GameFormModal
          initial={formState.game}
          metadataPriority={settings.metadataPriority}
          language={settings.language}
          t={t}
          onSave={handleSaveGame}
          onCancel={() => setFormState(null)}
        />
      )}

      {launch?.visible && (
        <LaunchOverlay
          launch={launch}
          t={t}
          stopping={stopping}
          onHide={handleHideLaunch}
          onStop={handleStopLaunch}
        />
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
}
