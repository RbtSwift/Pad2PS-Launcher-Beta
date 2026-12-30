import { Heart, Languages, LayoutGrid, Play, Settings as SettingsIcon, Star } from 'lucide-react';
import type { AppSettings, Game, RouteId } from '@/core/models';
import type { MessageKey } from '@/app/i18n';
import { Clock } from '@/ui/Clock';
import { GameArt } from '@/ui/GameArt';
import { Logo } from '@/ui/Logo';
import { ModeToggle } from '@/ui/ModeToggle';
import { SettingsScreen } from '@/features/settings/SettingsScreen';

interface DesktopShellProps {
  games: Game[];
  selectedGame: Game;
  route: RouteId;
  settings: AppSettings;
  t: (key: MessageKey) => string;
  onRouteChange: (route: RouteId) => void;
  onSelectGame: (id: string) => void;
  onOpenGame: (game: Game) => void;
  onToggleMode: () => void;
  onToggleLanguage: () => void;
  onSettingsChange: (next: AppSettings) => void;
  onResetSettings: () => void;
  onImportSettings: (next: AppSettings) => void;
}

export function DesktopShell({
  games,
  selectedGame,
  route,
  settings,
  t,
  onRouteChange,
  onSelectGame,
  onOpenGame,
  onToggleMode,
  onToggleLanguage,
  onSettingsChange,
  onResetSettings,
  onImportSettings,
}: DesktopShellProps) {
  const heroGame = games.some((game) => game.id === selectedGame.id)
    ? selectedGame
    : (games[0] ?? selectedGame);

  const navItems: Array<{ id: RouteId; label: string; icon: typeof LayoutGrid }> = [
    { id: 'library', label: t('library'), icon: LayoutGrid },
    { id: 'favorites', label: t('favorites'), icon: Heart },
    { id: 'settings', label: t('settings'), icon: SettingsIcon },
  ];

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
          {t('sampleData')}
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
          />
        </div>
      ) : (
        <>
          <main className="thin-scrollbar relative z-10 flex-1 overflow-y-auto">
            <section
              className="hero-bg relative border-b border-[var(--border-subtle)]"
              style={{
                background: `radial-gradient(900px 420px at 12% 0%, ${heroGame.accent}30, transparent 68%), radial-gradient(700px 380px at 88% 25%, ${heroGame.accent2}22, transparent 70%)`,
              }}
            >
              <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 lg:grid-cols-[1.25fr_0.75fr] lg:px-10 lg:py-14">
                <div className="min-w-0">
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
                    {t('featured')} · {heroGame.platformLabel}
                  </p>
                  <h1 className="font-display mt-3 text-5xl font-black leading-[0.95] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                    {heroGame.title}
                  </h1>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]">
                    <span>{heroGame.genre}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--text-secondary)]/60" />
                    <span>{heroGame.releaseYear}</span>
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
                    {heroGame.description}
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
            </section>

            <section className="mx-auto max-w-7xl px-6 py-8 lg:px-10 lg:py-10">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                    {route === 'favorites' ? t('yourFavorites') : t('yourLibrary')}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {games.length} {t('gamesCount')}
                  </p>
                </div>
              </div>

              {games.length === 0 ? (
                <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[var(--text-secondary)]">
                  {t('noFavorites')}
                </div>
              ) : (
                <div className="library-grid">
                  {games.map((game) => {
                    const selected = game.id === heroGame.id;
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
                        className="group rounded-2xl text-left transition-transform duration-200 hover:-translate-y-1"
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
                          {game.platformLabel} · {game.releaseYear}
                          {settings.showHours
                            ? ` · ${game.hoursPlayed.toLocaleString(settings.language, {
                                maximumFractionDigits: 1,
                              })} h`
                            : ''}
                        </p>
                      </button>
                    );
                  })}
                </div>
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
