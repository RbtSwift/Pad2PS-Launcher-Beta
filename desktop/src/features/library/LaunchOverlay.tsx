import { Loader2, Square, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDuration } from '@/core/library';

export interface LaunchState {
  gameId: string;
  title: string;
  startedAt: number;
  tracked: boolean;
  visible: boolean;
  status: 'starting' | 'running' | 'handoff';
}

interface LaunchOverlayProps {
  launch: LaunchState;
  t: (key: string) => string;
  stopping: boolean;
  onHide: () => void;
  onStop: () => void;
}

export function LaunchOverlay({ launch, t, stopping, onHide, onStop }: LaunchOverlayProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (launch.status !== 'running') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [launch.status]);

  const elapsed = Math.max(0, Math.round((now - launch.startedAt) / 1000));

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={launch.title}
    >
      <div className="glass-panel animate-fade-up w-full max-w-md rounded-3xl p-6 text-center shadow-2xl">
        {launch.status === 'handoff' ? (
          <>
            <div
              className="mx-auto grid h-14 w-14 place-items-center rounded-2xl text-white"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              <X size={24} />
            </div>
            <h2 className="font-display mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
              {t('game.handoffTitle')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {launch.title} — {t('game.handoffDesc')}
            </p>
            <button
              type="button"
              data-spatial-launch="true"
              data-spatial-default="true"
              onClick={onHide}
              className="mt-6 w-full rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              {t('game.close')}
            </button>
          </>
        ) : (
          <>
            <Loader2
              size={40}
              className="mx-auto animate-spin text-[var(--accent)]"
              aria-hidden="true"
            />
            <h2 className="font-display mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
              {launch.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {launch.status === 'starting' ? t('game.launching') : t('game.running')}
            </p>
            {launch.status === 'running' && (
              <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/50 p-4">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                  {t('game.elapsed')}
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold text-[var(--text-primary)]">
                  {formatDuration(elapsed)}
                </p>
              </div>
            )}
            <div className="mt-6 flex flex-col gap-2">
              {launch.status === 'running' && (
                <button
                  type="button"
                  data-spatial-launch="true"
                  disabled={stopping}
                  onClick={onStop}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-6 py-3 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                >
                  <Square size={15} />
                  <span>{stopping ? t('game.stopRequested') : t('game.stop')}</span>
                </button>
              )}
              <button
                type="button"
                data-spatial-launch="true"
                data-spatial-default="true"
                onClick={onHide}
                className="w-full rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.02]"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
              >
                {t('game.hide')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
