import { useEffect, useState } from 'react';
import type { Game } from '@/core/models';

interface GameArtProps {
  game: Game;
  className?: string;
  showTitle?: boolean;
  variant?: 'portrait' | 'wide';
}

function getInitials(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export function GameArt({
  game,
  className = '',
  showTitle = true,
  variant = 'portrait',
}: GameArtProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [game.coverUrl]);

  const showImage = Boolean(game.coverUrl) && !failed;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl ${className}`}
      style={{
        aspectRatio: variant === 'wide' ? '16 / 9' : '2 / 3',
        background: `linear-gradient(150deg, ${game.accent} 0%, ${game.accent2} 46%, #08080d 100%)`,
      }}
    >
      {showImage ? (
        <img
          src={game.coverUrl}
          alt={game.title}
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full ${variant === 'wide' ? 'object-contain' : 'object-cover'}`}
        />
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 15%, rgba(255,255,255,0.7) 0, transparent 35%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.35) 0, transparent 40%)',
            }}
          />
          <div
            className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-10 bottom-16 h-28 w-28 rounded-full border border-white/15"
            aria-hidden="true"
          />
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-5xl font-black tracking-tight text-white/85 drop-shadow-lg">
              {getInitials(game.title)}
            </span>
          </div>
        </>
      )}

      <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
        {game.platformLabel}
      </span>

      {showTitle && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3 pt-10">
          <p className="font-display line-clamp-2 text-sm font-bold leading-tight text-white">
            {game.title}
          </p>
        </div>
      )}
    </div>
  );
}
