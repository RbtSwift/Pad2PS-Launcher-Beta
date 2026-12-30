import { Monitor, Tv } from 'lucide-react';
import type { LauncherMode } from '@/core/models';

interface ModeToggleProps {
  mode: LauncherMode;
  label: string;
  onToggle: () => void;
  variant?: 'desktop' | 'bigpicture';
}

export function ModeToggle({ mode, label, onToggle, variant = 'desktop' }: ModeToggleProps) {
  const Icon = mode === 'desktop' ? Tv : Monitor;

  if (variant === 'bigpicture') {
    return (
      <button
        type="button"
        onClick={onToggle}
        data-spatial="true"
        aria-label={label}
        title={label}
        className="bp-tab flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/15"
      >
        <Icon size={17} />
        <span className="hidden xl:inline">{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
      style={{
        background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
        boxShadow: '0 8px 24px rgba(var(--accent-rgb), 0.28)',
      }}
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
}
