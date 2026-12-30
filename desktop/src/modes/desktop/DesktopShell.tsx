import { Heart, Languages, LayoutGrid, Play, Plus, RefreshCw, Settings as SettingsIcon, Star } from 'lucide-react';
import type { RouteId } from '@/core/models';
import { Clock } from '@/ui/Clock';
import { GameArt } from '@/ui/GameArt';
import { Logo } from '@/ui/Logo';
import { ModeToggle } from '@/ui/ModeToggle';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { LibraryToolbar } from '@/features/library/LibraryToolbar';
import { FocusCollection } from '@/features/library/FocusCollection';
import { VirtualizedCollection } from '@/features/library/VirtualizedCollection';
import type { ShellProps } from '@/modes/types';

interface DesktopShellProps extends ShellProps {
  onToggleLanguage: () => void;
}

export function DesktopShell({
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
  onToggleLanguage,
  onSettingsChange,
  onResetSettings,
  onImportSettings,
  folders,
  onFoldersChange,
  onImportPad2ps,
  removedGames,
  onRestoreGame,
  onOpenCommandPalette,
}: DesktopShellProps) {
  const heroGame = selectedGame;
  const hasFilters =
    query.trim().length > 0 ||
    sourceFilter !== 'all' ||
    collection !== 'all' ||
    Boolean(platformFilter || genreFilter);

  const navItems: Array<{ id: RouteId; label: string; icon: typeof LayoutGrid }> = [
    { id: 'library', label: t('library'), icon: LayoutGrid },
    { id: 'favorites', label: t('favorites'), icon: Heart },
    { id: 'settings', label: t('settings'), icon: SettingsIcon },
  ];

  const emptyGridText =
    route === 'favorites'
      ? hasFilters
        ? t('library.noFavoritesFiltered')
        : t('noFavorites')
      : hasFilters
        ? t('library.noResults')
        : t('library.emptyDesc');

  return (
    <div className="app-bg relative flex h-screen flex-col overflow-hidden">
      <header className="relative z-20 flex items-center gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-deep)]/70 px-6 py-3 backdrop-blur-xl">
        <Logo />

        <nav
          className="ml-4 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-1"
          aria-label="Navegação principal"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onRouteChange(item.id)}
                data-spatial="true"
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  active
                    ? {
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                        boxShadow: '0 4px 16px rgba(var(--accent-rgb), 0.3)',
                      }
                    : undefined
                }
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <span className="font-mono-tech hidden rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--text-secondary)] 2xl:inline">
          {libraryCount} {t('gamesCount')}
        </span>

        <div className="ml-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t('languageToggle')}
            title={t('languageToggle')}
            className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <Languages size={14} />
            <span>{settings.language === 'pt-BR' ? 'PT' : 'EN'}</span>
          </button>

          {settings.showClock && (
            <div className="hidden sm:block">
              <Clock language={settings.language} />
            </div>
          )}

          <ModeToggle mode={settings.mode} label={t('bigPicture')} onToggle={onToggleMode} />
        </div>
      </header>

      {route === 'settings' ? (
        <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
          <SettingsScreen
            settings={settings}
            variant="desktop"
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
        </div>
      ) : (
        <>
          <main className="thin-scrollbar relative z-10 flex-1 overflow-y-auto">
            {view !== 'focus' && <section
              className="hero-bg relative border-b border-[var(--border-subtle)]"
              style={
                heroGame
                  ? {
                      background: `radial-gradient(900px 420px at 12% 0%, ${heroGame.accent}30, transparent 68%), radial-gradient(700px 380px at 88% 25%, ${heroGame.accent2}22, transparent 70%)`,
                    }
                  : undefined
              }
            >
              {heroGame ? (
                <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 lg:grid-cols-[1.25fr_0.75fr] lg:px-10 lg:py-14">
                  <div className="min-w-0">
                    <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
                      {t('featured')} · {heroGame.platformLabel}
                    </p>
                    <h1 className="font-display mt-3 text-5xl font-black leading-[0.95] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                      {heroGame.title}
                    </h1>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]">
                      {heroGame.genre && <span>{heroGame.genre}</span>}
                      {heroGame.genre && heroGame.releaseYear > 0 && (
                        <span className="h-1 w-1 rounded-full bg-[var(--text-secondary)]/60" />
                      )}
                      {heroGame.releaseYear > 0 && <span>{heroGame.releaseYear}</span>}
                      {settings.showHours && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-[var(--text-secondary)]/60" />
                          <span>
                            {heroGame.hoursPlayed.toLocaleString(settings.language, {
                              maximumFractionDigits: 1,
                            })}{' '}
                            {t('hoursPlayed')}
                          </span>
                        </>
                      )}
                      {heroGame.favorite && (
                        <span className="flex items-center gap-1 text-[var(--accent)]">
                          <Star size={14} fill="currentColor" /> {t('favorites')}
                        </span>
                      )}
                    </div>
                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-primary)]/85">
                      {heroGame.description ||
                        (heroGame.sample
                          ? t('game.sampleHint')
                          : t('game.noLaunch'))}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenGame(heroGame)}
                        data-spatial="true"
                        data-spatial-default="true"
                        className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
                        style={{
                          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                          boxShadow: '0 12px 30px rgba(var(--accent-rgb), 0.35)',
                        }}
                      >
                        <Play size={16} fill="currentColor" />
                        <span>{t('play')}</span>
                      </button>
                      <span className="text-xs text-[var(--text-secondary)]">{t('selectGameHint')}</span>
                    </div>
                  </div>

                  <div className="hidden justify-center lg:flex">
                    <GameArt
                      game={heroGame}
                      className="w-48 rotate-2 transition-transform duration-500 hover:rotate-0 xl:w-56"
                    />
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-6 py-12 lg:px-10 lg:py-16">
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
                    {t('yourLibrary')}
                  </p>
                  <h1 className="font-display max-w-2xl text-4xl font-black leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
                    {route === 'favorites' && games.length === 0 && libraryCount > 0
                      ? t('noFavorites')
                      : libraryCount > 0 && hasFilters
                        ? t('library.noResults')
                        : t('library.emptyTitle')}
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                    {t('library.emptyDesc')}
                  </p>
                  {libraryCount === 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        data-spatial="true"
                        data-spatial-default="true"
                        onClick={onAddGame}
                        className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.03]"
                        style={{
                          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                          boxShadow: '0 12px 30px rgba(var(--accent-rgb), 0.35)',
                        }}
                      >
                        <Plus size={16} />
                        <span>{t('library.add')}</span>
                      </button>
                      <button
                        type="button"
                        data-spatial="true"
                        onClick={onScan}
                        disabled={scanning}
                        className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
                      >
                        <RefreshCw size={15} className={scanning ? 'animate-spin' : ''} />
                        <span>{scanning ? t('library.scanning') : t('library.scan')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>}

            <section className="mx-auto max-w-7xl px-6 py-8 lg:px-10 lg:py-10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                    {route === 'favorites' ? t('yourFavorites') : t('yourLibrary')}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {games.length} {t('gamesCount')}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <LibraryToolbar
                  variant="desktop"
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

              {games.length === 0 ? (
                <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[var(--text-secondary)]">
                  {emptyGridText}
                </div>
              ) : view === 'focus' ? (
                <FocusCollection
                  games={games}
                  selectedGame={heroGame}
                  variant="desktop"
                  t={t}
                  onSelectGame={onSelectGame}
                  onOpenGame={onOpenGame}
                />
              ) : (
                <VirtualizedCollection
                  items={games}
                  variant="desktop"
                  view={view}
                  coverSize={settings.coverSize}
                  label={t(`view.${view}`)}
                  renderItem={(game) => {
                    const selected = game.id === heroGame?.id;
                    if (view === 'list') {
                      return (
                        <button
                          key={game.id}
                          type="button"
                          data-spatial="true"
                          aria-pressed={selected}
                          onClick={() => {
                            onSelectGame(game.id);
                            onOpenGame(game);
                          }}
                          onFocus={() => onSelectGame(game.id)}
                          className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-2 text-left transition-colors hover:border-[var(--accent)]"
                          style={selected ? { borderColor: 'var(--accent)' } : undefined}
                        >
                          <GameArt game={game} variant="wide" showTitle={false} className="h-full w-32 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-[var(--text-primary)]">
                              {game.title}
                            </span>
                            <span className="mt-1 block truncate text-xs text-[var(--text-secondary)]">
                              {[game.platformLabel, game.genre, game.releaseYear || ''].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          {game.favorite && <Heart size={16} fill="currentColor" className="mr-3 shrink-0 text-[var(--accent)]" />}
                        </button>
                      );
                    }
                    return (
                      <button
                        key={game.id}
                        type="button"
                        data-spatial="true"
                        aria-pressed={selected}
                        aria-label={game.title}
                        onClick={() => {
                          onSelectGame(game.id);
                          onOpenGame(game);
                        }}
                        onFocus={() => onSelectGame(game.id)}
                        onMouseEnter={() => onSelectGame(game.id)}
                        className="group h-full min-w-0 rounded-2xl text-left transition-transform duration-200 hover:-translate-y-1"
                      >
                        <div
                          className="rounded-2xl transition-all duration-200"
                          style={
                            selected
                              ? {
                                  boxShadow:
                                    '0 0 0 2px var(--accent), 0 18px 40px rgba(var(--accent-rgb), 0.28)',
                                }
                              : undefined
                          }
                        >
                          <GameArt game={game} showTitle={false} className="w-full" />
                        </div>
                        <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                          <p
                            className={`font-display line-clamp-1 text-sm font-bold ${
                              selected ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {game.title}
                          </p>
                          {game.favorite && (
                            <Heart
                              size={13}
                              className="mt-0.5 shrink-0 text-[var(--accent)]"
                              fill="currentColor"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 truncate px-0.5 text-[11px] text-[var(--text-secondary)]">
                          {game.platformLabel}
                          {game.releaseYear > 0 ? ` · ${game.releaseYear}` : ''}
                          {settings.showHours
                            ? ` · ${game.hoursPlayed.toLocaleString(settings.language, {
                                maximumFractionDigits: 1,
                              })} h`
                            : ''}
                        </p>
                      </button>
                    );
                  }}
                />
              )}
            </section>
          </main>

          <footer className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-deep)]/75 px-6 py-2.5 text-[11px] text-[var(--text-secondary)] backdrop-blur-xl">
            <span>{t('desktopHint')}</span>
            <span className="font-mono-tech">{t('modeHint')}</span>
          </footer>
        </>
      )}
    </div>
  );
}
