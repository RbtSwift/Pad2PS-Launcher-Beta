import { X } from 'lucide-react';
import type { Game } from '@/core/models';
import type { MessageKey } from '@/app/i18n';
import { GameArt } from '@/ui/GameArt';

interface GamePreviewModalProps {
  game: Game;
  t: (key: MessageKey) => string;
  language: string;
  onClose: () => void;
}

export function GamePreviewModal({ game, t, language, onClose }: GamePreviewModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t('previewTitle')}
      onClick={onClose}
    >
      <div
        className="glass-panel animate-fade-up relative w-full max-w-xl rounded-3xl p-6 shadow-2xl sm:p-8"
        style={{
          background: `linear-gradient(160deg, ${game.accent}22, var(--bg-surface) 55%)`,
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col gap-6 sm:flex-row">
          <GameArt game={game} className="mx-auto w-36 shrink-0 sm:mx-0" />
          <div className="min-w-0 flex-1">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
              {t('previewTitle')}
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight text-[var(--text-primary)]">
              {game.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {game.platformLabel} · {game.genre} · {game.releaseYear}
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {game.hoursPlayed.toLocaleString(language, { maximumFractionDigits: 1 })} {t('hoursPlayed')}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]/90">
              {game.description}
            </p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/55 p-4 text-sm text-[var(--text-secondary)]">
          {t('playLaterNote')}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            data-spatial-modal="true"
            data-spatial-modal-default="true"
            onClick={onClose}
            className="rounded-full px-6 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            }}
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
