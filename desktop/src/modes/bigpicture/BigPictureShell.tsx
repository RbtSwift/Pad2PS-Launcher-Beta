import { useEffect, useMemo, useState } from 'react';
import { Heart, LayoutGrid, Play, Plus, RefreshCw, Settings as SettingsIcon, Star } from 'lucide-react';
import type { Game, RouteId } from '@/core/models';
import { controllerLabels } from '@/core/controller';
import { Clock } from '@/ui/Clock';
import { GameArt } from '@/ui/GameArt';
import { Logo } from '@/ui/Logo';
import { ModeToggle } from '@/ui/ModeToggle';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { LibraryToolbar } from '@/features/library/LibraryToolbar';
import { FocusCollection } from '@/features/library/FocusCollection';
import { VirtualizedCollection, VirtualizedHorizontalList } from '@/features/library/VirtualizedCollection';
import type { ShellProps } from '@/modes/types';

function safeBackdrop(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

export function BigPictureShell({
  games,
  libraryCount,
  selectedGame,
  route,
  settings,
  t,
  query,
  onQueryChange,
  sourceFilter,
  onSourceFilterChange,
  sort,
  onSortChange,
  collection,
  onCollectionChange,
  platformFilter,
  onPlatformFilterChange,
  platformOptions,
  genreFilter,
  onGenreFilterChange,
  genreOptions,
  view,
  onViewChange,
  scanning,
  onScan,
  onScanAsync,
  onAddGame,
  onRouteChange,
  onSelectGame,
  onOpenGame,
  onToggleMode,
  onSettingsChange,
  onResetSettings,
  onImportSettings,
  folders,
  onFoldersChange,
  onImportPad2ps,
  removedGames,
  onRestoreGame,
  onOpenCommandPalette,
  screensaverActive,
  onScreensaverWake,
}: ShellProps) {
  const heroGame = selectedGame;
  const hasFilters =
    query.trim().length > 0 ||
    sourceFilter !== 'all' ||
    collection !== 'all' ||
    Boolean(platformFilter || genreFilter);
  const [slideIndex, setSlideIndex] = useState(0);
  const layout = settings.bpLayout;
  const backdrop = safeBackdrop(settings.bpBackdrop);
  const screenGame = games.length > 0 ? games[slideIndex % games.length] : null;

  useEffect(() => {
    if (!screensaverActive || settings.screensaverStyle !== 'slideshow' || games.length < 2) return;
    const timer = window.setInterval(() => {
      setSlideIndex((index) => (index + 1) % games.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [games.length, screensaverActive, settings.screensaverStyle]);

  const navItems: Array<{ id: RouteId; label: string; icon: typeof LayoutGrid }> = [
    { id: 'library', label: t('library'), icon: LayoutGrid },
    { id: 'favorites', label: t('favorites'), icon: Heart },
    { id: 'settings', label: t('settings'), icon: SettingsIcon },
  ];

  const labels = controllerLabels(settings.controllerLayout);
  const hint =
    settings.language === 'pt-BR'
      ? `${labels.confirm} / Enter: abrir · ${labels.back} / Esc: voltar · ${labels.guide} ou Ctrl+Shift+B: alternar modo`
      : `${labels.confirm} / Enter: open · ${labels.back} / Esc: back · ${labels.guide} or Ctrl+Shift+B: switch mode`;

  const renderCard = (game: Game, className = 'bp-card') => {
    const selected = game.id === heroGame?.id;
    return (
      <button
        key={game.id}
        type="button"
        data-spatial="true"
        data-spatial-default={selected ? 'true' : undefined}
        aria-pressed={selected}
        aria-label={game.title}
        onClick={() => {
          onSelectGame(game.id);
          onOpenGame(game);
        }}
        onFocus={() => onSelectGame(game.id)}
        onMouseEnter={() => onSelectGame(game.id)}
        className={`${className} shrink-0 rounded-2xl border border-white/10 bg-white/5 p-1.5 text-left`}
        style={
          selected
            ? {
                borderColor: 'rgba(var(--accent-rgb), 0.7)',
                background: 'rgba(var(--accent-rgb), 0.12)',
              }
            : undefined
        }
      >
        <GameArt game={game} variant="wide" showTitle={false} className="w-full rounded-xl" />
        <p className="font-display mt-2 line-clamp-1 px-1 text-sm font-bold text-white">
          {game.title}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate px-1 pb-1 text-[11px] text-white/50">
          {game.platformLabel}
          {settings.showHours
            ? ` · ${game.hoursPlayed.toLocaleString(settings.language, {
                maximumFractionDigits: 1,
              })} h`
            : ''}
          {game.favorite && (
            <Heart size={11} className="shrink-0 text-white/70" fill="currentColor" />
          )}
        </p>
      </button>
    );
  };

  const renderEmptyLibrary = () => (
    <div className="mx-auto w-full max-w-[1500px] px-8 py-10 lg:px-12">
      <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.28em] text-white/65">
        {t('yourLibrary')}
      </p>
      <h1 className="font-display mt-3 max-w-3xl text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-6xl">
        {route === 'favorites' && libraryCount > 0
          ? t('noFavorites')
          : libraryCount > 0 && hasFilters
            ? t('library.noResults')
            : t('library.emptyTitle')}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">{t('library.emptyDesc')}</p>
      {libraryCount === 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-spatial="true"
            data-spatial-default="true"
            onClick={onAddGame}
            className="flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 18px 45px rgba(var(--accent-rgb), 0.4)',
            }}
          >
            <Plus size={19} />
            <span>{t('library.add')}</span>
          </button>
          <button
            type="button"
            data-spatial="true"
            onClick={onScan}
            disabled={scanning}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white disabled:opacity-60"
          >
            <RefreshCw size={18} className={scanning ? 'animate-spin' : ''} />
            <span>{scanning ? t('library.scanning') : t('library.scan')}</span>
          </button>
        </div>
      )}
    </div>
  );

  const renderFeatured = (dock = false) => (
    <div
      className={`mx-auto grid w-full max-w-[1500px] items-center gap-8 px-8 py-5 lg:px-12 ${
        dock ? 'lg:grid-cols-[0.9fr_1.1fr]' : 'lg:grid-cols-[1fr_1fr]'
      }`}
    >
      <div className={`min-w-0 ${dock ? 'lg:order-2' : ''}`}>
        <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.28em] text-white/65">
          {t('featured')} · {heroGame?.platformLabel}
        </p>
        <h1 className="font-display mt-3 text-5xl font-black leading-[0.92] tracking-tight text-white drop-shadow-2xl sm:text-6xl xl:text-7xl">
          {heroGame?.title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-white/70">
          {heroGame?.genre && <span>{heroGame.genre}</span>}
          {heroGame?.genre && heroGame.releaseYear > 0 && (
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          )}
          {heroGame && heroGame.releaseYear > 0 && <span>{heroGame.releaseYear}</span>}
          {settings.showHours && heroGame && (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
              <span>
                {heroGame.hoursPlayed.toLocaleString(settings.language, {
                  maximumFractionDigits: 1,
                })}{' '}
                {t('hoursPlayed')}
              </span>
            </>
          )}
          {heroGame?.favorite && (
            <span className="flex items-center gap-1 text-white">
              <Star size={16} fill="currentColor" /> {t('favorites')}
            </span>
          )}
        </div>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/78">
          {heroGame?.description || (heroGame?.sample ? t('game.sampleHint') : t('game.noLaunch'))}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-spatial="true"
            data-spatial-default={games.length === 1 ? 'true' : undefined}
            onClick={() => heroGame && onOpenGame(heroGame)}
            className="bp-action flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-bold text-white shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              boxShadow: '0 18px 45px rgba(var(--accent-rgb), 0.4)',
            }}
          >
            <Play size={20} fill="currentColor" />
            <span>{t('playNow')}</span>
          </button>
          <span className="text-sm text-white/55">{t('selectGameHint')}</span>
        </div>
      </div>
      <div className={`flex justify-center ${dock ? 'lg:order-1' : ''}`}>
        {heroGame && (
          <GameArt
            game={heroGame}
            variant="wide"
            className={`w-full max-w-2xl border-white/20 shadow-[0_40px_90px_rgba(0,0,0,0.65)] ${
              dock ? 'max-h-[36vh]' : 'max-h-[44vh]'
            }`}
          />
        )}
      </div>
    </div>
  );

  const platformShelves = useMemo(
    () =>
      Array.from(
        games.reduce((shelves, game) => {
          const shelf = shelves.get(game.platformLabel) ?? [];
          shelf.push(game);
          shelves.set(game.platformLabel, shelf);
          return shelves;
        }, new Map<string, Game[]>()),
      ),
    [games],
  );

  return (
    <div
      data-bp-layout={layout}
      className="bp-root fixed inset-0 z-10 flex select-none flex-col overflow-hidden text-white"
      style={{ backgroundColor: '#06060b' }}
    >
      {backdrop && (
        <img
          src={backdrop}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(1100px 620px at 12% 8%, rgba(var(--accent-rgb), 0.23), transparent 62%), linear-gradient(180deg, rgba(5,5,10,0.55) 0%, rgba(5,5,10,0.16) 35%, rgba(5,5,10,0.82) 100%)',
        }}
      />
      <div
        className="bp-glow pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full opacity-30 blur-3xl"
        style={{ background: heroGame?.accent ?? '#FF2E93' }}
      />
      <div
        className="bp-glow pointer-events-none absolute -right-16 top-16 h-72 w-72 rounded-full opacity-20 blur-3xl"
        style={{ background: heroGame?.accent2 ?? '#6C2BFF' }}
      />

      <header className="relative z-20 flex items-center gap-3 px-4 pt-5 sm:px-8 lg:px-12">
        <div className="[&_.font-mono-tech]:text-white/60 [&_.font-display]:text-white">
          <Logo />
        </div>
        <span
          className="font-mono-tech rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white"
          style={{
            background: 'rgba(var(--accent-rgb), 0.22)',
            border: '1px solid rgba(var(--accent-rgb), 0.4)',
          }}
        >
          Big Picture
        </span>

        <nav className="ml-1 flex items-center gap-1" aria-label="Navegação principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-spatial="true"
                aria-current={active ? 'page' : undefined}
                onClick={() => onRouteChange(item.id)}
                className="bp-tab flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm font-semibold text-white/80 backdrop-blur-md hover:bg-white/10"
                style={
                  active ? { background: 'rgba(var(--accent-rgb), 0.24)', color: '#fff' } : undefined
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {settings.showClock && (
            <div className="hidden sm:block">
              <Clock language={settings.language} light />
            </div>
          )}
          <ModeToggle
            mode={settings.mode}
            label={t('exitBigPicture')}
            onToggle={onToggleMode}
            variant="bigpicture"
          />
        </div>
      </header>

      {route === 'settings' ? (
        <main className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
          <SettingsScreen
            settings={settings}
            variant="bigpicture"
            t={t}
            onChange={onSettingsChange}
            onResetAll={onResetSettings}
            onImport={onImportSettings}
            folders={folders}
            onFoldersChange={onFoldersChange}
            onScan={onScanAsync}
            onImportPad2ps={onImportPad2ps}
            removedGames={removedGames}
            onRestoreGame={onRestoreGame}
          />
        </main>
      ) : (
        <>
          <div className="relative z-10 mx-auto w-full max-w-[1500px] px-8 pt-4 lg:px-12">
            <LibraryToolbar
              variant="bigpicture"
              query={query}
              onQueryChange={onQueryChange}
              sourceFilter={sourceFilter}
              onSourceFilterChange={onSourceFilterChange}
              sort={sort}
              onSortChange={onSortChange}
              collection={collection}
              onCollectionChange={onCollectionChange}
              platform={platformFilter}
              onPlatformChange={onPlatformFilterChange}
              platformOptions={platformOptions}
              genre={genreFilter}
              onGenreChange={onGenreFilterChange}
              genreOptions={genreOptions}
              view={view}
              onViewChange={onViewChange}
              onOpenCommandPalette={onOpenCommandPalette}
              scanning={scanning}
              onAddGame={onAddGame}
              onScan={onScan}
              t={t}
            />
          </div>

          <main
            className={`relative z-10 flex min-h-0 flex-1 overflow-hidden ${
              layout === 'compact' ? 'items-start' : 'items-center'
            }`}
          >
            {games.length === 0 ? (
              renderEmptyLibrary()
            ) : view === 'focus' ? (
              <FocusCollection
                games={games}
                selectedGame={heroGame}
                variant="bigpicture"
                t={t}
                onSelectGame={onSelectGame}
                onOpenGame={onOpenGame}
              />
            ) : view === 'list' ? (
              <VirtualizedCollection
                items={games}
                variant="bigpicture"
                view="list"
                coverSize={settings.coverSize}
                label={t('view.list')}
                renderItem={(game) => {
                  const selected = game.id === heroGame?.id;
                  return (
                    <button
                      key={game.id}
                      type="button"
                      data-spatial="true"
                      data-spatial-default={selected ? 'true' : undefined}
                      onClick={() => {
                        onSelectGame(game.id);
                        onOpenGame(game);
                      }}
                      onFocus={() => onSelectGame(game.id)}
                      className={`flex h-full w-full items-center gap-4 rounded-2xl border p-2 text-left ${
                        selected ? 'border-[var(--accent)] bg-white/10' : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <GameArt
                        game={game}
                        variant="wide"
                        showTitle={false}
                        className="h-full w-32 shrink-0 rounded-xl sm:w-44"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-lg font-bold">{game.title}</span>
                        <span className="mt-1 block truncate text-sm text-white/55">
                          {game.platformLabel}{game.genre ? ` · ${game.genre}` : ''}
                        </span>
                      </span>
                      {game.favorite && <Heart size={18} fill="currentColor" className="mr-3 text-white/75" />}
                    </button>
                  );
                }}
              />
            ) : layout === 'cinema' ? (
              heroGame ? renderFeatured() : null
            ) : layout === 'dock' ? (
              heroGame ? renderFeatured(true) : null
            ) : layout === 'shelves' ? (
              <div className="thin-scrollbar mx-auto flex h-full w-full max-w-[1500px] flex-col gap-6 overflow-y-auto px-8 py-6 lg:px-12">
                {platformShelves.map(([platform, shelfGames]) => (
                  <section key={platform}>
                    <h2 className="font-display mb-3 text-xl font-bold text-white">
                      {platform}
                    </h2>
                    <VirtualizedHorizontalList
                      items={shelfGames}
                      itemSize={276}
                      label={platform}
                      className="h-[270px] px-1 pb-4 pt-1"
                      renderItem={(game) => renderCard(game, 'bp-card bp-shelf-card')}
                    />
                  </section>
                ))}
              </div>
            ) : layout === 'tiles' ? (
              <VirtualizedCollection
                items={games}
                variant="bigpicture"
                view="grid"
                coverSize={settings.coverSize}
                label={t('view.grid')}
                renderItem={(game) =>
                  renderCard(game, 'bp-tile h-full w-full rounded-2xl border border-white/10 bg-white/5 p-2 text-left')
                }
              />
            ) : (
              <VirtualizedCollection
                items={games}
                variant="bigpicture"
                view="list"
                coverSize={settings.coverSize}
                label={t('view.list')}
                renderItem={(game) => {
                  const selected = game.id === heroGame?.id;
                  return (
                    <button
                      key={game.id}
                      type="button"
                      data-spatial="true"
                      data-spatial-default={selected ? 'true' : undefined}
                      onClick={() => {
                        onSelectGame(game.id);
                        onOpenGame(game);
                      }}
                      onFocus={() => onSelectGame(game.id)}
                      className={`flex h-full w-full items-center gap-4 rounded-2xl border p-2 text-left ${
                        selected
                          ? 'border-[var(--accent)] bg-white/10'
                          : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <GameArt game={game} variant="wide" showTitle={false} className="w-32 shrink-0 rounded-xl sm:w-44" />
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-lg font-bold">{game.title}</span>
                        <span className="mt-1 block truncate text-sm text-white/55">
                          {game.platformLabel}{game.genre ? ` · ${game.genre}` : ''}
                        </span>
                      </span>
                      {game.favorite && <Heart size={18} fill="currentColor" className="mr-3 text-white/75" />}
                    </button>
                  );
                }}
              />
            )}
          </main>

          <footer className="relative z-20 px-8 pb-5 lg:px-12">
            {view === 'grid' && (layout === 'cinema' || layout === 'dock') && games.length > 0 && (
              <VirtualizedHorizontalList
                items={games}
                itemSize={settings.coverSize === 'large' ? 256 : settings.coverSize === 'small' ? 192 : 224}
                label={t('view.grid')}
                className={`h-[230px] px-1 pb-4 pt-1 ${layout === 'dock' ? 'justify-center' : ''}`}
                renderItem={(game) => renderCard(game)}
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-white/50">
              {settings.showBpHints ? <span>{hint}</span> : <span />}
              <span className="font-mono-tech">
                {games.length} {t('gamesCount')}
              </span>
            </div>
          </footer>
        </>
      )}

      {screensaverActive && (
        <div
          className="absolute inset-0 z-50 grid place-items-center overflow-hidden bg-black text-white"
          onPointerDownCapture={(event) => {
            onScreensaverWake();
            event.preventDefault();
            event.stopPropagation();
          }}
          onPointerMoveCapture={(event) => {
            onScreensaverWake();
            event.preventDefault();
            event.stopPropagation();
          }}
          onWheelCapture={(event) => {
            onScreensaverWake();
            event.preventDefault();
            event.stopPropagation();
          }}
          onTouchStartCapture={(event) => {
            onScreensaverWake();
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {settings.screensaverStyle === 'slideshow' && screenGame?.coverUrl ? (
            <img
              key={screenGame.id}
              src={screenGame.coverUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full animate-fade-up object-contain opacity-55"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/80" />
          <div className="relative z-10 flex flex-col items-center gap-5 text-center">
            {settings.screensaverStyle === 'slideshow' && screenGame && (
              <div>
                <p className="font-display text-3xl font-bold text-white/85 sm:text-5xl">
                  {screenGame.title}
                </p>
                <p className="mt-2 text-sm text-white/60">{screenGame.platformLabel}</p>
              </div>
            )}
            <Clock language={settings.language} light />
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-white/50">
              {t('screensaver.title')} · {t('screensaver.wake')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
