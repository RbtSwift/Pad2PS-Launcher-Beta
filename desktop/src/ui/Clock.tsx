import { useEffect, useState } from 'react';
import type { Language } from '@/core/models';

interface ClockProps {
  language: Language;
  light?: boolean;
}

export function Clock({ language, light = false }: ClockProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString(language, { weekday: 'short', day: '2-digit', month: 'short' });

  return (
    <div className={`text-right leading-tight ${light ? 'text-white' : 'text-[var(--text-primary)]'}`}>
      <div className="font-display text-lg font-bold tabular-nums">{time}</div>
      <div className={`font-mono-tech text-[10px] uppercase tracking-wider ${light ? 'text-white/55' : 'text-[var(--text-secondary)]'}`}>
        {date.replace('.', '')}
      </div>
    </div>
  );
}
