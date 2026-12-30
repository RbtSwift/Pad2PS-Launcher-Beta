import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Command, Gamepad2, Search, Settings, X } from 'lucide-react';
import type { AppSettings, Game, RouteId } from '@/core/models';
import { normalizeTitle } from '@/core/library';
import { THEMES } from '@/core/themes';
import { fieldOptionLabel, SETTINGS_FIELDS } from '@/features/settings/fields';

interface CommandPaletteProps {
  games: Game[];
  settings: AppSettings;
  t: (key: string) => string;
  onClose: () => void;
  onRouteChange: (route: RouteId) => void;
  onOpenGame: (game: Game) => void;
  onSettingsChange: (settings: AppSettings) => void;
}

interface PaletteAction {
  id: string;
  label: string;
  detail: string;
  keywords: string;
  icon: 'game' | 'screen' | 'setting';
  run: () => void;
}

export function CommandPalette({
  games,
  settings,
  t,
  onClose,
  onRouteChange,
  onOpenGame,
  onSettingsChange,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const actions = useMemo<PaletteAction[]>(() => {
    const routes: Array<{ id: RouteId; label: string; icon: PaletteAction['icon'] }> = [
      { id: 'library', label: t('library'), icon: 'screen' },
      { id: 'favorites', label: t('favorites'), icon: 'screen' },
      { id: 'settings', label: t('settings'), icon: 'screen' },
    ];
    const list: PaletteAction[] = routes.map((route) => ({
      id: `route-${route.id}`,
      label: t('palette.open').replace('{name}', route.label),
      detail: t('palette.screen'),
      keywords: route.label,
      icon: route.icon,
      run: () => {
        onRouteChange(route.id);
        onClose();
      },
    }));

    for (const game of games) {
      list.push({
        id: `game-${game.id}`,
        label: game.title,
        detail: `${game.platformLabel}${game.genre ? ` · ${game.genre}` : ''}`,
        keywords: `${game.title} ${game.platformLabel} ${game.genre} ${game.consoleSystem ?? ''}`,
        icon: 'game',
        run: () => {
          onOpenGame(game);
          onClose();
        },
      });
    }

    for (const field of SETTINGS_FIELDS) {
      const fieldLabel = t(field.labelKey);
      if (field.kind === 'toggle') {
        const next = !Boolean(field.get(settings));
        const actionLabel = t(next ? 'palette.enable' : 'palette.disable').replace(
          '{name}',
          fieldLabel,
        );
        list.push({
          id: `setting-${field.id}-${next}`,
          label: actionLabel,
          detail: t('palette.setting'),
          keywords: `${fieldLabel} ${field.keywords} ${actionLabel}`,
          icon: 'setting',
          run: () => {
            onSettingsChange(field.set(settings, next));
            onClose();
          },
        });
        continue;
      }

      const options =
        field.options ??
        (field.id === 'theme'
          ? THEMES.map((theme) => ({ value: theme.id, label: theme.name }))
          : []);
      for (const option of options) {
        const valueLabel = fieldOptionLabel(option, t);
        const actionLabel = t('palette.set').replace('{name}', fieldLabel).replace('{value}', valueLabel);
        list.push({
          id: `setting-${field.id}-${option.value}`,
          label: actionLabel,
          detail: t('palette.setting'),
          keywords: `${fieldLabel} ${field.keywords} ${valueLabel} ${actionLabel}`,
          icon: 'setting',
          run: () => {
            onSettingsChange(field.set(settings, option.value));
            onClose();
          },
        });
      }
    }
    return list;
  }, [games, onClose, onOpenGame, onRouteChange, onSettingsChange, settings, t]);

  const results = useMemo(() => {
    const words = normalizeTitle(query).split(' ').filter(Boolean);
    const matching = actions.filter((action) => {
      const haystack = normalizeTitle(`${action.label} ${action.detail} ${action.keywords}`);
      return words.every((word) => haystack.includes(word));
    });
    return matching.slice(0, 12);
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activeIndex + direction + results.length) % Math.max(1, results.length);
      setActiveIndex(next);
      buttonRefs.current[next]?.focus();
      return;
    }
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement && results[activeIndex]) {
      event.preventDefault();
      results[activeIndex].run();
    }
  };

  const iconFor = (icon: PaletteAction['icon']) =>
    icon === 'game' ? <Gamepad2 size={16} /> : icon === 'screen' ? <Command size={16} /> : <Settings size={16} />;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-[12vh] backdrop-blur-sm sm:p-8 sm:pt-[15vh]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <section
        className="glass-panel w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={t('palette.title')}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-5">
          <Search size={18} className="shrink-0 text-[var(--accent)]" />
          <input
            autoFocus
            data-spatial-modal="true"
            data-bp-text-input="true"
            data-spatial-default="true"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('palette.placeholder')}
            aria-label={t('palette.placeholder')}
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]"
          />
          <kbd className="hidden rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[10px] text-[var(--text-secondary)] sm:inline">
            Ctrl K
          </kbd>
          <button
            type="button"
            data-spatial-modal="true"
            onClick={onClose}
            aria-label={t('close')}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="thin-scrollbar max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--text-secondary)]">
              {t('palette.empty')}
            </p>
          ) : (
            results.map((action, index) => (
              <button
                key={action.id}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                data-spatial-modal="true"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={action.run}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors ${
                  activeIndex === index
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
                  {iconFor(action.icon)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{action.label}</span>
                  <span className="mt-0.5 block truncate text-xs opacity-70">{action.detail}</span>
                </span>
                {index === activeIndex && (
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    {t('palette.enter')}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
