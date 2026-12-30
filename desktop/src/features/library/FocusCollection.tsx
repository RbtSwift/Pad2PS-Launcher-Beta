import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { Game } from '@/core/models';
import { GameArt } from '@/ui/GameArt';

interface FocusCollectionProps {
  games: Game[];
  selectedGame: Game | null;
  variant: 'desktop' | 'bigpicture';
  t: (key: string) => string;
  onSelectGame: (id: string) => void;
  onOpenGame: (game: Game) => void;
}

export function FocusCollection({
  games,
  selectedGame,
  variant,
  t,
  onSelectGame,
  onOpenGame,
}: FocusCollectionProps) {
  if (!selectedGame || games.length === 0) return null;
  const index = games.findIndex((game) => game.id === selectedGame.id);
  const move = (direction: number) => {
    const nextIndex = (Math.max(0, index) + direction + games.length) % games.length;
    onSelectGame(games[nextIndex].id);
  };
  const big = variant === 'bigpicture';
  const buttonClass = `flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
    big
      ? 'border-white/20 bg-white/10 text-white'
      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
  }`;

  return (
    <section
      aria-label={t('view.focus')}
      className={`mx-auto grid w-full max-w-5xl items-center gap-6 rounded-3xl border p-5 sm:grid-cols-[minmax(180px,0.8fr)_1.2fr] sm:p-7 ${
        big
          ? 'border-white/15 bg-black/25 text-white'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 text-[var(--text-primary)]'
      }`}
      style={big ? { maxHeight: '100%' } : undefined}
    >
      <GameArt
        game={selectedGame}
        variant="wide"
        showTitle={false}
        className="mx-auto w-full max-w-md"
      />
      <div className="min-w-0">
        <p className={`font-mono-tech text-xs uppercase tracking-[0.2em] ${big ? 'text-white/60' : 'text-[var(--text-secondary)]'}`}>
          {selectedGame.platformLabel} · {index + 1} / {games.length}
        </p>
        <h2 className="font-display mt-2 line-clamp-2 text-3xl font-black tracking-tight sm:text-4xl">
          {selectedGame.title}
        </h2>
        <p className={`mt-3 line-clamp-4 text-sm leading-relaxed ${big ? 'text-white/70' : 'text-[var(--text-secondary)]'}`}>
          {selectedGame.description || selectedGame.genre || t('game.noLaunch')}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            data-spatial="true"
            data-spatial-default="true"
            onClick={() => onOpenGame(selectedGame)}
            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
          >
            <Play size={15} fill="currentColor" />
            <span>{t('game.page')}</span>
          </button>
          <button
            type="button"
            data-spatial="true"
            aria-label={t('library.previousGame')}
            onClick={() => move(-1)}
            className={buttonClass}
          >
            <ChevronLeft size={16} />
            <span>{t('library.previousGame')}</span>
          </button>
          <button
            type="button"
            data-spatial="true"
            aria-label={t('library.nextGame')}
            onClick={() => move(1)}
            className={buttonClass}
          >
            <span>{t('library.nextGame')}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
