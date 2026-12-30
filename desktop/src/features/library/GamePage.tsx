import { Clock, Heart, Image as ImageIcon, Pencil, Play, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { Game } from '@/core/models';
import { formatLastPlayed } from '@/core/library';
import { GameArt } from '@/ui/GameArt';
import { CoverPicker } from '@/features/library/CoverPicker';

interface GamePageProps {
  game: Game;
  t: (key: string) => string;
  language: string;
  onClose: () => void;
  onEdit: (game: Game) => void;
  onUpdate: (game: Game) => void;
  onRemove: (id: string) => void;
  onPlay: (game: Game) => void;
  onToggleFavorite: (id: string) => void;
}

export function GamePage({
  game,
  t,
  language,
  onClose,
  onEdit,
  onUpdate,
  onRemove,
  onPlay,
  onToggleFavorite,
}: GamePageProps) {
  const [showCover, setShowCover] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const meta = [
    game.platformLabel,
    game.genre,
    game.releaseYear > 0 ? String(game.releaseYear) : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const hoursLabel = game.hoursPlayed.toLocaleString(language, { maximumFractionDigits: 1 });
  const commandLine = [game.command, ...game.args].filter(Boolean).join(' ');
  const hasLaunch = Boolean(commandLine || game.launchUrl);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${t('game.page')}: ${game.title}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="glass-panel animate-fade-up relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl shadow-2xl"
        style={{
          background: `linear-gradient(150deg, ${game.accent}26, var(--bg-surface) 48%)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-50"
          style={{
            background: `radial-gradient(600px 180px at 15% 0%, ${game.accent}55, transparent 70%)`,
          }}
        />

        <button
          type="button"
          data-spatial-modal="true"
          onClick={onClose}
          aria-label={t('game.close')}
          title={t('game.close')}
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <X size={18} />
        </button>

        <div className="thin-scrollbar relative max-h-[calc(100vh-3rem)] overflow-y-auto p-5 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
            <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-48">
              <GameArt game={game} className="w-full" showTitle={false} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {game.sample && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
                  >
                    {t('game.sample')}
                  </span>
                )}
                {game.favorite && (
                  <span className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    <Heart size={11} fill="currentColor" /> {t('favorites')}
                  </span>
                )}
              </div>

              <h2 className="font-display mt-2 pr-12 text-3xl font-black leading-tight tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {game.title}
              </h2>
              {meta && <p className="mt-2 text-sm text-[var(--text-secondary)]">{meta}</p>}

              <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 p-3">
                  <p className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    <Clock size={12} /> {t('game.hours')}
                  </p>
                  <p className="font-display mt-1 text-xl font-extrabold text-[var(--text-primary)]">
                    {hoursLabel} h
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 p-3">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    {t('game.lastPlayed')}
                  </p>
                  <p className="font-display mt-1 text-base font-bold text-[var(--text-primary)]">
                    {formatLastPlayed(game.lastPlayed, language, t('game.never'))}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 p-3">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    {t('game.playCount')}
                  </p>
                  <p className="font-display mt-1 text-xl font-extrabold text-[var(--text-primary)]">
                    {game.playCount || 0}
                  </p>
                </div>
              </div>

              {game.description && (
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]/88">
                  {game.description}
                </p>
              )}

              {game.sample && (
                <p className="mt-3 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-deep)]/35 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {t('game.sampleHint')}
                </p>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-spatial-modal="true"
              data-spatial-default="true"
              onClick={() => onPlay(game)}
              className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                boxShadow: '0 12px 28px rgba(var(--accent-rgb), 0.32)',
              }}
            >
              <Play size={16} fill="currentColor" />
              <span>{t('game.play')}</span>
            </button>

            <button
              type="button"
              data-spatial-modal="true"
              onClick={() => onToggleFavorite(game.id)}
              aria-pressed={game.favorite}
              className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Heart size={15} fill={game.favorite ? 'currentColor' : 'none'} className={game.favorite ? 'text-[var(--accent)]' : ''} />
              <span>{game.favorite ? t('game.favoriteRemove') : t('game.favoriteAdd')}</span>
            </button>

            <button
              type="button"
              data-spatial-modal="true"
              onClick={() => onEdit(game)}
              className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Pencil size={15} />
              <span>{t('game.edit')}</span>
            </button>

            <button
              type="button"
              data-spatial-modal="true"
              aria-expanded={showCover}
              onClick={() => setShowCover((previous) => !previous)}
              className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <ImageIcon size={15} />
              <span>{showCover ? t('cover.hideFinder') : t('cover.find')}</span>
            </button>

            {!confirmRemove ? (
              <button
                type="button"
                data-spatial-modal="true"
                onClick={() => setConfirmRemove(true)}
                className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-red-400/60 hover:text-red-400"
              >
                <Trash2 size={15} />
                <span>{t('game.remove')}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-2 py-1">
                <button
                  type="button"
                  data-spatial-modal="true"
                  onClick={() => onRemove(game.id)}
                  className="flex items-center gap-1.5 rounded-full bg-red-500/80 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-500"
                >
                  <Trash2 size={13} />
                  <span>{t('game.confirmRemove')}</span>
                </button>
                <button
                  type="button"
                  data-spatial-modal="true"
                  onClick={() => setConfirmRemove(false)}
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {t('game.cancel')}
                </button>
              </div>
            )}
          </div>

          {showCover && (
            <div className="mt-5">
              <CoverPicker
                title={game.title}
                consoleSystem={game.consoleSystem}
                coverUrl={game.coverUrl}
                t={t}
                scope="modal"
                onChange={(url, source) =>
                  onUpdate({
                    ...game,
                    coverUrl: url || undefined,
                    coverSource: url ? (source ?? 'manual') : undefined,
                  })
                }
              />
            </div>
          )}

          <div className="mt-7 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/35 p-4">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t('game.sources')}
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {game.sources.map((source) => (
                  <span
                    key={`${source.type}:${source.id}`}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {source.label}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {game.sources.length > 1 ? (
                  language === 'en-US' ? (
                    'This game was found in more than one source and stays as a single entry.'
                  ) : (
                    'Este jogo foi encontrado em mais de uma origem e continua como uma entrada só.'
                  )
                ) : (
                  `${t('game.origin')}: ${game.sources[0]?.label ?? game.platformLabel}`
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/35 p-4">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t('game.command')}
              </h3>
              {hasLaunch ? (
                <div className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {commandLine && (
                    <p className="font-mono-tech break-all rounded-lg bg-[var(--bg-deep)]/60 px-2.5 py-2 text-[var(--text-primary)]">
                      {commandLine}
                    </p>
                  )}
                  {game.launchUrl && (
                    <p className="font-mono-tech break-all rounded-lg bg-[var(--bg-deep)]/60 px-2.5 py-2 text-[var(--text-primary)]">
                      {game.launchUrl}
                    </p>
                  )}
                  {game.workingDir && <p className="break-all">{game.workingDir}</p>}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{t('game.noLaunch')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
