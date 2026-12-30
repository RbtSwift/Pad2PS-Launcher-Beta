import { Gamepad2 } from 'lucide-react';

interface LogoProps {
  compact?: boolean;
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white"
        style={{
          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
          boxShadow: '0 8px 24px rgba(var(--accent-rgb), 0.35)',
        }}
      >
        <Gamepad2 size={20} strokeWidth={2.4} />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-lg font-extrabold tracking-tight">
            PAD<span style={{ color: 'var(--accent)' }}>2</span>PS
          </div>
          <div className="font-mono-tech mt-1 text-[10px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">
            Launcher Beta
          </div>
        </div>
      )}
    </div>
  );
}
