import { useEffect, useState } from 'react';
import { CONTROLLER_BUTTON_OPTIONS } from '@/core/controller';

interface PadState {
  index: number;
  id: string;
  connected: boolean;
  buttons: boolean[];
  axes: number[];
}

function shortButtonName(index: number): string {
  const option = CONTROLLER_BUTTON_OPTIONS.find((item) => item.value === String(index));
  if (!option) return `B${index}`;
  return option.label.replace(/\s*\(\d+\)$/, '');
}

function readPad(): PadState | null {
  if (typeof navigator.getGamepads !== 'function') return null;
  const pads = navigator.getGamepads();
  const pad = Array.from(pads).find((item) => item && item.connected);
  if (!pad) return null;
  return {
    index: pad.index,
    id: pad.id,
    connected: pad.connected,
    buttons: pad.buttons.map((button) => Boolean(button.pressed)),
    axes: Array.from(pad.axes),
  };
}

interface ControllerTesterProps {
  t: (key: string) => string;
}

export function ControllerTester({ t }: ControllerTesterProps) {
  const [pad, setPad] = useState<PadState | null>(null);
  const [supported] = useState(() => typeof navigator.getGamepads === 'function');

  useEffect(() => {
    if (!supported) return;

    setPad(readPad());
    const timer = window.setInterval(() => setPad(readPad()), 70);
    const refresh = () => setPad(readPad());
    window.addEventListener('gamepadconnected', refresh);
    window.addEventListener('gamepaddisconnected', refresh);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('gamepadconnected', refresh);
      window.removeEventListener('gamepaddisconnected', refresh);
    };
  }, [supported]);

  if (!supported) {
    return (
      <div className="settings-info-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-5 text-sm text-[var(--text-secondary)]">
        {t('controller.none')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-4">
        <p className="text-sm text-[var(--text-secondary)]">{t('controller.tester.desc')}</p>
      </div>

      {!pad ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 p-8 text-center text-sm text-[var(--text-secondary)]">
          {t('controller.none')}
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display truncate text-base font-bold text-[var(--text-primary)]">
                  {pad.id}
                </p>
                <p className="font-mono-tech mt-1 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  #{pad.index}
                </p>
              </div>
              <span
                className="rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
              >
                {t('controller.tester.connected')}
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-display mb-2 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('controller.tester.buttons')}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {pad.buttons.map((pressed, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors"
                  style={
                    pressed
                      ? {
                          borderColor: 'var(--accent)',
                          background: 'rgba(var(--accent-rgb), 0.18)',
                          color: 'var(--text-primary)',
                        }
                      : {
                          borderColor: 'var(--border-subtle)',
                          background: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <span className="truncate">{shortButtonName(index)}</span>
                  <span className="font-mono-tech shrink-0 text-[10px] opacity-70">{index}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display mb-2 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('controller.tester.axes')}
            </h3>
            <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-4">
              {pad.axes.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">—</p>
              ) : (
                pad.axes.map((value, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="font-mono-tech w-12 text-[11px] text-[var(--text-secondary)]">
                      eixo {index}
                    </span>
                    <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-deep)]">
                      <div
                        className="absolute top-0 h-full rounded-full"
                        style={{
                          left: `${Math.min(50, ((value + 1) / 2) * 100)}%`,
                          width: `${(Math.abs(value) / 2) * 100}%`,
                          background: 'linear-gradient(90deg, var(--accent), var(--accent-2))',
                        }}
                      />
                    </div>
                    <span className="font-mono-tech w-12 text-right text-[11px] tabular-nums text-[var(--text-secondary)]">
                      {value.toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
