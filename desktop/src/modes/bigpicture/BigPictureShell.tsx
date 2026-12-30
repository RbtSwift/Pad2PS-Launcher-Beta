import { Heart, LayoutGrid, Play, Plus, RefreshCw, Settings as SettingsIcon, Star } from 'lucide-react';
import type { RouteId } from '@/core/models';
import { controllerLabels } from '@/core/controller';
import { Clock } from '@/ui/Clock';
import { GameArt } from '@/ui/GameArt';
import { Logo } from '@/ui/Logo';
import { ModeToggle } from '@/ui/ModeToggle';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { LibraryToolbar } from '@/features/library/LibraryToolbar';
import type { ShellProps } from '@/modes/types';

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
}: ShellProps) {
  const heroGame = selectedGame;
  const hasFilters = query.trim().length > 0 || sourceFilter !== 'all';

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

  return (
    <div
      className="bp-root fixed inset-0 z-10 flex select-none flex-col overflow-hidden text-white"
      style={{
        background: `radial-gradient(1100px 620px at 12% 8%, ${heroGame?.accent ?? '#FF2E93'}3d, transparent 62%), radial-gradient(900px 560px at 88% 82%, ${heroGame?.accent2 ?? '#6C2BFF'}33, transparent 64%), #06060b`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,5,10,0.55) 0%, transparent 26%, transparent 66%, rgba(5,5,10,0.8) 100%)',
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

      <header className="relative z-20 flex items-center gap-4 px-8 pt-7 lg:px-12">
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

        <nav className="ml-3 flex items-center gap-2" aria-label="Navegação principal">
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
                className="bp-tab flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white/80 backdrop-blur-md hover:bg-white/10"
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
              scanning={scanning}
              onAddGame={onAddGame}
              onScan={onScan}
              t={t}
            />
          </div>

          <main className="relative z-10 flex min-h-0 flex-1 items-center overflow-hidden">
            {heroGame ? (
              <div className="mx-auto grid w-full max-w-[1500px] items-center gap-8 px-8 py-4 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12 lg:px-12">
                <div className="min-w-0">
                  <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.28em] text-white/65">
                    {t('featured')} · {heroGame.platformLabel}
                  </p>
                  <h1 className="font-display mt-3 text-5xl font-black leading-[0.92] tracking-tight text-white drop-shadow-2xl sm:text-6xl xl:text-7xl">
                    {heroGame.title}
                  </h1>
                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-white/70">
                    {heroGame.genre && <span>{heroGame.genre}</span>}
                    {heroGame.genre && heroGame.releaseYear > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
                    )}
                    {heroGame.releaseYear > 0 && <span>{heroGame.releaseYear}</span>}
                    {settings.showHours && (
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
                    {heroGame.favorite && (
                      <span className="flex items-center gap-1 text-white">
                        <Star size={16} fill="currentColor" /> {t('favorites')}
                      </span>
                    )}
                  </div>
                  <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/78">
                    {heroGame.description ||
                      (heroGame.sample ? t('game.sampleHint') : t('game.noLaunch'))}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      data-spatial="true"
                      onClick={() => onOpenGame(heroGame)}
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

                <div className="hidden justify-center xl:flex">
                  <GameArt
                    game={heroGame}
                    className="animate-float-soft w-56 border-white/20 shadow-[0_40px_90px_rgba(0,0,0,0.65)] 2xl:w-64"
                  />
                </div>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-[1500px] px-8 lg:px-12">
                <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.28em] text-white/65">
                  {t('yourLibrary')}
                </p>
                <h1 className="font-display mt-3 max-w-3xl text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-6xl">
                  {route === 'favorites' && games.length === 0 && libraryCount > 0
                    ? t('noFavorites')
                    : libraryCount > 0 && hasFilters
                      ? t('library.noResults')
                      : t('library.emptyTitle')}
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                  {t('library.emptyDesc')}
                </p>
                {libraryCount === 0 && (
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-spatial="true"
                      data-spatial-default="true"
                      onClick={onAddGame}
                      className="flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white transition-transform hover:scale-[1.03]"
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
                      className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/10 disabled:opacity-60"
                    >
                      <RefreshCw size={18} className={scanning ? 'animate-spin' : ''} />
                      <span>{scanning ? t('library.scanning') : t('library.scan')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </main>

          <footer className="relative z-20 px-8 pb-6 lg:px-12">
            {games.length > 0 ? (
              <div className="no-scrollbar flex gap-4 overflow-x-auto px-1 pb-4 pt-1 sm:gap-5">
                {games.map((game) => {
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
                      className="bp-card shrink-0 rounded-2xl border border-white/10 bg-white/5 p-1.5 text-left"
                      style={
                        selected
                          ? {
                              borderColor: 'rgba(var(--accent-rgb), 0.7)',
                              background: 'rgba(var(--accent-rgb), 0.12)',
                            }
                          : undefined
                      }
                    >
                      <GameArt game={game} showTitle={false} className="w-full rounded-xl" />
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
                })}
              </div>
            ) : (
              <div className="pb-4 text-sm text-white/55">
                {route === 'favorites' && libraryCount > 0
                  ? t('noFavorites')
                  : `${games.length} ${t('gamesCount')}`}
              </div>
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
    </div>
  );
}
