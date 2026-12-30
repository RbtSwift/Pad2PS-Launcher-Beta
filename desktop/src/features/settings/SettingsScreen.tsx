import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Database,
  Download,
  ExternalLink,
  Folder,
  FolderPlus,
  Gamepad2,
  Info,
  Library,
  Palette,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Upload,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { AppSettings, Game } from '@/core/models';
import {
  DEFAULT_SETTINGS,
  LIBRARY_KEY,
  STORAGE_KEY,
  isHexColor,
  normalizeSettings,
} from '@/core/storage';
import type { ImportSummary, ScanSummary } from '@/modes/types';
import { THEMES, getTheme } from '@/core/themes';
import { soundEngine } from '@/services/sound';
import {
  SETTINGS_FIELDS,
  fieldOptionLabel,
  findFields,
  type FieldDef,
  type FieldValue,
  type SectionId,
} from '@/features/settings/fields';
import { ControllerTester } from '@/features/settings/ControllerTester';

const APP_VERSION = '0.1.0';
const REPO_URL = 'https://github.com/RbtSwift/Pad2PS-Launcher-Beta';

interface TabDef {
  id: string;
  labelKey: string;
}

type GroupId = 'preferences' | 'library' | 'data' | 'system';

interface SectionDef {
  id: SectionId;
  group: GroupId;
  labelKey: string;
  icon: LucideIcon;
  tabs: TabDef[];
}

const GROUPS: Array<{ id: GroupId; labelKey: string }> = [
  { id: 'preferences', labelKey: 'group.preferences' },
  { id: 'library', labelKey: 'group.library' },
  { id: 'data', labelKey: 'group.data' },
  { id: 'system', labelKey: 'group.system' },
];

const SECTIONS: SectionDef[] = [
  {
    id: 'general',
    group: 'preferences',
    labelKey: 'sec.general',
    icon: Settings,
    tabs: [
      { id: 'app', labelKey: 'tab.general.app' },
      { id: 'library', labelKey: 'tab.general.library' },
      { id: 'bigpicture', labelKey: 'tab.general.bigpicture' },
      { id: 'integrations', labelKey: 'tab.general.integrations' },
    ],
  },
  {
    id: 'appearance',
    group: 'preferences',
    labelKey: 'sec.appearance',
    icon: Palette,
    tabs: [
      { id: 'themes', labelKey: 'tab.appearance.themes' },
      { id: 'colors', labelKey: 'tab.appearance.colors' },
      { id: 'covers', labelKey: 'tab.appearance.covers' },
      { id: 'motion', labelKey: 'tab.appearance.motion' },
    ],
  },
  {
    id: 'controller',
    group: 'preferences',
    labelKey: 'sec.controller',
    icon: Gamepad2,
    tabs: [
      { id: 'overview', labelKey: 'tab.controller.overview' },
      { id: 'mapping', labelKey: 'tab.controller.mapping' },
      { id: 'test', labelKey: 'tab.controller.test' },
    ],
  },
  {
    id: 'games',
    group: 'preferences',
    labelKey: 'sec.games',
    icon: Star,
    tabs: [
      { id: 'defaults', labelKey: 'tab.games.defaults' },
      { id: 'performance', labelKey: 'tab.games.performance' },
    ],
  },
  {
    id: 'library',
    group: 'library',
    labelKey: 'sec.library',
    icon: Library,
    tabs: [
      { id: 'folders', labelKey: 'tab.library.folders' },
      { id: 'scanner', labelKey: 'tab.library.scanner' },
      { id: 'metadata', labelKey: 'tab.library.metadata' },
      { id: 'removed', labelKey: 'tab.library.removed' },
    ],
  },
  {
    id: 'emulators',
    group: 'library',
    labelKey: 'sec.emulators',
    icon: Cpu,
    tabs: [
      { id: 'catalog', labelKey: 'tab.emulators.catalog' },
      { id: 'bios', labelKey: 'tab.emulators.bios' },
    ],
  },
  {
    id: 'data',
    group: 'data',
    labelKey: 'sec.data',
    icon: Database,
    tabs: [
      { id: 'backup', labelKey: 'tab.data.backup' },
      { id: 'saves', labelKey: 'tab.data.saves' },
      { id: 'storage', labelKey: 'tab.data.storage' },
      { id: 'logs', labelKey: 'tab.data.logs' },
    ],
  },
  {
    id: 'about',
    group: 'system',
    labelKey: 'sec.about',
    icon: Info,
    tabs: [{ id: 'about', labelKey: 'tab.about.about' }],
  },
];

const PLACEHOLDERS: Record<string, { titleKey: string; descKey: string }> = {
  'games/defaults': { titleKey: 'placeholder.phase2', descKey: 'placeholder.phase2.games' },
  'games/performance': {
    titleKey: 'placeholder.phase8',
    descKey: 'placeholder.phase8.performance',
  },
  'emulators/catalog': {
    titleKey: 'placeholder.phase7',
    descKey: 'placeholder.phase7.emulators',
  },
  'emulators/bios': {
    titleKey: 'placeholder.phase7',
    descKey: 'placeholder.phase7.emulators',
  },
  'data/saves': { titleKey: 'placeholder.phase8', descKey: 'placeholder.phase8.saves' },
  'data/logs': { titleKey: 'placeholder.phase8', descKey: 'placeholder.phase8.logs' },
};

const ACCENT_PRESETS = [
  '#FF2E93',
  '#F472B6',
  '#FF6B00',
  '#FF8906',
  '#FACC15',
  '#00FF88',
  '#00F0FF',
  '#38BDF8',
  '#2563EB',
  '#8B5CF6',
  '#DC2626',
];

interface SettingsScreenProps {
  settings: AppSettings;
  variant: 'desktop' | 'bigpicture';
  t: (key: string) => string;
  onChange: (next: AppSettings) => void;
  onResetAll: () => void;
  onImport: (next: AppSettings) => void;
  folders: string[];
  onFoldersChange: (next: string[]) => void;
  onScan: () => Promise<ScanSummary>;
  onImportPad2ps: (raw: unknown) => ImportSummary;
  removedGames: Game[];
  onRestoreGame: (id: string) => void;
}

export function SettingsScreen({
  settings,
  variant,
  t,
  onChange,
  onResetAll,
  onImport,
  folders,
  onFoldersChange,
  onScan,
  onImportPad2ps,
  removedGames,
  onRestoreGame,
}: SettingsScreenProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('general');
  const [activeTab, setActiveTab] = useState<Record<SectionId, string>>(() => {
    const initial = {} as Record<SectionId, string>;
    for (const section of SECTIONS) initial[section.id] = section.tabs[0].id;
    return initial;
  });
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const changedCount = useMemo(
    () =>
      SETTINGS_FIELDS.filter(
        (field) => field.get(settings) !== field.get(DEFAULT_SETTINGS),
      ).length +
      (JSON.stringify(settings.metadataPriority) === JSON.stringify(DEFAULT_SETTINGS.metadataPriority)
        ? 0
        : 1),
    [settings],
  );

  const changedInSection = (section: SectionId) =>
    SETTINGS_FIELDS.filter(
      (field) =>
        field.section === section && field.get(settings) !== field.get(DEFAULT_SETTINGS),
    ).length +
    (section === 'library' &&
    JSON.stringify(settings.metadataPriority) !== JSON.stringify(DEFAULT_SETTINGS.metadataPriority)
      ? 1
      : 0);

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return SETTINGS_FIELDS.filter((field) => {
      const haystack = [
        t(field.labelKey),
        t(field.descKey),
        field.keywords,
        t(`sec.${field.section}`),
        t(`tab.${field.section}.${field.tab}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [isSearching, normalizedQuery, t]);

  const currentSection = SECTIONS.find((section) => section.id === activeSection) ?? SECTIONS[0];
  const currentTab = activeTab[activeSection];
  const currentTabLabel =
    currentSection.tabs.find((tab) => tab.id === currentTab)?.labelKey ??
    currentSection.tabs[0].labelKey;
  const currentFields = findFields(activeSection, currentTab);

  const selectSection = (section: SectionId) => {
    setActiveSection(section);
    setQuery('');
  };

  const padding = variant === 'bigpicture' ? 'px-6 py-6 lg:px-10' : 'px-5 py-5 lg:px-8 lg:py-7';
  const CurrentSectionIcon = currentSection.icon;

  const renderFields = (fields: FieldDef[], showPath = false) =>
    fields.map((field) => (
      <SettingRow
        key={field.id}
        field={field}
        settings={settings}
        t={t}
        onChange={onChange}
        showPath={showPath}
      />
    ));

  const renderTabContent = () => {
    const key = `${activeSection}/${currentTab}`;

    if (key === 'library/folders') {
      return <FoldersPanel t={t} folders={folders} onFoldersChange={onFoldersChange} />;
    }
    if (key === 'library/scanner') {
      return <ScannerPanel t={t} onScan={onScan} onImportPad2ps={onImportPad2ps} />;
    }
    if (key === 'library/metadata') {
      return <MetadataPriorityPanel settings={settings} t={t} onChange={onChange} />;
    }
    if (key === 'library/removed') {
      return <RemovedGamesPanel games={removedGames} t={t} onRestore={onRestoreGame} />;
    }
    if (currentTab === 'test') return <ControllerTester t={t} />;
    if (currentTab === 'backup') {
      return <BackupPanel settings={settings} t={t} onImport={onImport} />;
    }
    if (currentTab === 'storage') return <StoragePanel t={t} />;
    if (activeSection === 'about') return <AboutPanel t={t} />;
    if (currentTab === 'integrations') return <IntegrationsPanel t={t} />;

    const placeholder = PLACEHOLDERS[key];
    if (currentFields.length === 0 && placeholder) {
      return <PlaceholderCard titleKey={placeholder.titleKey} descKey={placeholder.descKey} t={t} />;
    }

    return (
      <>
        {renderFields(currentFields)}
        {key === 'appearance/motion' && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t('setting.testSound')}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {t('setting.soundVolume.desc')}
              </p>
            </div>
            <button
              type="button"
              data-spatial="true"
              onClick={() => soundEngine.play('confirm')}
              disabled={!settings.soundEnabled}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              <Volume2 size={16} />
              <span>{t('setting.testSound')}</span>
            </button>
          </div>
        )}
        {key === 'controller/overview' && <ConnectedControllers t={t} />}
      </>
    );
  };

  return (
    <div
      className={`flex h-full min-h-0 bg-[var(--bg-deep)]/90 backdrop-blur-xl ${
        variant === 'bigpicture' ? 'text-[15px]' : 'text-sm'
      }`}
    >
      <aside
        className={`flex shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/65 ${
          variant === 'bigpicture' ? 'w-60 lg:w-72' : 'w-56 sm:w-60 lg:w-64'
        }`}
      >
        <div className="px-4 pb-3 pt-4">
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl text-white"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              <Settings size={16} />
            </span>
            <h1 className="font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
              {t('settings.title')}
            </h1>
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{t('settings.subtitle')}</p>

          <div className="relative mt-3">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
            />
            <input
              type="search"
              data-spatial="true"
              data-bp-text-input="true"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('settings.search')}
              aria-label={t('settings.searchLabel')}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/70 py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <nav
          className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-2"
          aria-label={t('settings.title')}
        >
          {GROUPS.map((group) => (
            <div key={group.id} className="mb-4">
              <p className="font-mono-tech px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                {t(group.labelKey)}
              </p>
              <div className="space-y-1">
                {SECTIONS.filter((section) => section.group === group.id).map((section) => {
                  const Icon = section.icon;
                  const active = section.id === activeSection && !isSearching;
                  const sectionChanged = changedInSection(section.id);
                  return (
                    <button
                      key={section.id}
                      type="button"
                      data-spatial="true"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => selectSection(section.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-semibold transition-colors ${
                        active
                          ? 'text-white'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                      }`}
                      style={
                        active
                          ? {
                              background:
                                'linear-gradient(135deg, var(--accent), var(--accent-2))',
                            }
                          : undefined
                      }
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="flex-1 truncate">{t(section.labelKey)}</span>
                      {sectionChanged > 0 && (
                        <span
                          className="font-mono-tech rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                          style={{
                            background: active
                              ? 'rgba(255,255,255,0.22)'
                              : 'rgba(var(--accent-rgb), 0.18)',
                            color: active ? '#fff' : 'var(--accent)',
                          }}
                        >
                          {sectionChanged}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3">
          <p className="mb-2 text-[11px] text-[var(--text-secondary)]">
            {changedCount > 0
              ? `${changedCount} ${t('settings.changedCount')}`
              : t('settings.allDefault')}
          </p>
          <button
            type="button"
            data-spatial="true"
            disabled={changedCount === 0}
            onClick={onResetAll}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={14} />
            <span>{t('settings.restoreAll')}</span>
          </button>
        </div>
      </aside>

      <section className={`thin-scrollbar min-w-0 flex-1 overflow-y-auto ${padding}`}>
        {isSearching ? (
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
              {t('settings.searchResults')}
            </p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
              “{query.trim()}”
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {searchResults.length} {t('settings.searchCount')}
            </p>
            <div className="mt-5 space-y-3">
              {searchResults.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 p-8 text-center text-sm text-[var(--text-secondary)]">
                  {t('settings.noResults')}
                </div>
              ) : (
                renderFields(searchResults, true)
              )}
            </div>
          </div>
        ) : (
          <div>
            <header>
              <div className="flex items-start gap-3">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    boxShadow: '0 8px 24px rgba(var(--accent-rgb), 0.25)',
                  }}
                >
                  <CurrentSectionIcon size={20} />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                    {t(currentSection.labelKey)}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {t(`sec.${currentSection.id}.desc`)}
                  </p>
                </div>
              </div>

              {currentSection.tabs.length > 1 && (
                <div
                  className="mt-5 flex flex-wrap gap-2"
                  role="tablist"
                  aria-label={t(currentSection.labelKey)}
                >
                  {currentSection.tabs.map((tab) => {
                    const active = tab.id === currentTab;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-spatial="true"
                        onClick={() =>
                          setActiveTab((previous) => ({ ...previous, [activeSection]: tab.id }))
                        }
                        className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                          active
                            ? 'border-transparent text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                        style={
                          active
                            ? {
                                background:
                                  'linear-gradient(135deg, var(--accent), var(--accent-2))',
                              }
                            : undefined
                        }
                      >
                        {t(tab.labelKey)}
                      </button>
                    );
                  })}
                </div>
              )}
            </header>

            <p className="font-mono-tech mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              {t(currentTabLabel)}
            </p>

            <div className="mt-3 space-y-3">{renderTabContent()}</div>
          </div>
        )}
      </section>
    </div>
  );
}

interface SettingRowProps {
  field: FieldDef;
  settings: AppSettings;
  t: (key: string) => string;
  onChange: (next: AppSettings) => void;
  showPath?: boolean;
}

function SettingRow({ field, settings, t, onChange, showPath = false }: SettingRowProps) {
  const value = field.get(settings);
  const changed = value !== field.get(DEFAULT_SETTINGS);
  const label = t(field.labelKey);

  const restore = () => onChange(field.set(settings, field.get(DEFAULT_SETTINGS)));

  return (
    <div
      id={`setting-${field.id}`}
      className="rounded-2xl border p-4 transition-colors"
      style={
        changed
          ? {
              borderColor: 'rgba(var(--accent-rgb), 0.55)',
              background:
                'linear-gradient(135deg, rgba(var(--accent-rgb), 0.08), var(--bg-surface))',
            }
          : {
              borderColor: 'var(--border-subtle)',
              background: 'color-mix(in srgb, var(--bg-surface) 70%, transparent)',
            }
      }
    >
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          {showPath && (
            <p className="font-mono-tech mb-1 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
              {t(`sec.${field.section}`)} · {t(`tab.${field.section}.${field.tab}`)}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {label}
            </h3>
            {changed && (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
              >
                {t('settings.changedBadge')}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
            {t(field.descKey)}
          </p>
          {field.id === 'controllerLayout' && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]/80">
              {t('setting.controllerLayout.note')}
            </p>
          )}
          {field.kind === 'cycle' && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]/80">
              {t('setting.mappingHint')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FieldControl field={field} value={value} label={label} t={t} onChange={onChange} settings={settings} />
          {changed && (
            <button
              type="button"
              data-spatial="true"
              onClick={restore}
              title={t('settings.restoreOne')}
              aria-label={`${t('settings.restoreOne')}: ${label}`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface FieldControlProps {
  field: FieldDef;
  value: FieldValue;
  label: string;
  t: (key: string) => string;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

function FieldControl({ field, value, label, t, settings, onChange }: FieldControlProps) {
  if (field.kind === 'text') {
    return (
      <input
        type="url"
        data-spatial="true"
        data-bp-text-input="true"
        value={stringValue(value)}
        aria-label={label}
        placeholder="https://"
        onChange={(event) => onChange(field.set(settings, event.target.value))}
        className="w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/60 px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] sm:max-w-xl"
      />
    );
  }

  if (field.kind === 'theme-gallery') {
    return <ThemeGallery settings={settings} t={t} onChange={onChange} />;
  }

  if (field.kind === 'accent') {
    return <AccentControl settings={settings} t={t} onChange={onChange} />;
  }

  if (field.kind === 'toggle') {
    const checked = Boolean(value);
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-spatial="true"
        onClick={() => onChange(field.set(settings, !checked))}
        className="relative h-7 w-12 shrink-0 rounded-full border transition-colors"
        style={{
          background: checked
            ? 'linear-gradient(135deg, var(--accent), var(--accent-2))'
            : 'var(--bg-elevated)',
          borderColor: checked ? 'transparent' : 'var(--border-subtle)',
        }}
      >
        <span
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all"
          style={{ left: checked ? '26px' : '3px' }}
        />
      </button>
    );
  }

  if (field.kind === 'cycle') {
    const options = field.options ?? [];
    const currentIndex = Math.max(
      0,
      options.findIndex((option) => option.value === String(value)),
    );
    const current = options[currentIndex];
    const next = options[(currentIndex + 1) % options.length];
    return (
      <button
        type="button"
        data-spatial="true"
        aria-label={`${label}: ${current ? fieldOptionLabel(current, t) : stringValue(value)}`}
        onClick={() => {
          if (next) onChange(field.set(settings, next.value));
        }}
        className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
      >
        <span>{current ? fieldOptionLabel(current, t) : stringValue(value)}</span>
        <ChevronRight size={15} className="text-[var(--text-secondary)]" />
      </button>
    );
  }

  // segmented
  const options = field.options ?? [];
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1"
    >
      {options.map((option) => {
        const active = String(value) === option.value;
        return (
          <button
            key={option.value}
            type="button"
            data-spatial="true"
            aria-pressed={active}
            onClick={() => onChange(field.set(settings, option.value))}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? 'text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            style={
              active
                ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }
                : undefined
            }
          >
            {fieldOptionLabel(option, t)}
          </button>
        );
      })}
    </div>
  );
}

function stringValue(value: FieldValue): string {
  return typeof value === 'string' ? value : String(value);
}

function ThemeGallery({
  settings,
  t,
  onChange,
}: {
  settings: AppSettings;
  t: (key: string) => string;
  onChange: (next: AppSettings) => void;
}) {
  const activeTheme = getTheme(settings.theme);

  return (
    <div className="w-full space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {THEMES.map((theme) => {
          const selected = theme.id === settings.theme;
          const textPrimary = theme.isLight ? '#0F172A' : '#F4F4F6';
          const textSecondary = theme.isLight ? '#57708A' : '#9B9BAA';
          return (
            <button
              key={theme.id}
              type="button"
              data-spatial="true"
              aria-pressed={selected}
              onClick={() => onChange({ ...settings, theme: theme.id })}
              className="rounded-2xl border p-3 text-left transition-transform hover:-translate-y-0.5"
              style={{
                background: `linear-gradient(145deg, ${theme.hex}26, ${theme.bgSurface} 55%, ${theme.bgDeep})`,
                borderColor: selected ? theme.hex : 'var(--border-subtle)',
                boxShadow: selected ? `0 0 0 2px ${theme.hex}` : undefined,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="h-6 w-6 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${theme.hex}, ${theme.secondaryHex})`,
                  }}
                />
                {selected && <Check size={15} style={{ color: theme.hex }} />}
              </div>
              <p
                className="font-display mt-2.5 text-sm font-bold leading-tight"
                style={{ color: textPrimary }}
              >
                {theme.name}
              </p>
              <p className="mt-1 text-[11px] leading-snug" style={{ color: textSecondary }}>
                {theme.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <div
        className="rounded-2xl border p-4"
        style={{
          background: activeTheme.bgDeep,
          borderColor: 'var(--border-subtle)',
          color: activeTheme.isLight ? '#0F172A' : '#F4F4F6',
        }}
      >
        <p
          className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: activeTheme.hex }}
        >
          {t('setting.coverPreview')} · {activeTheme.name}
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div
            className="h-20 w-14 shrink-0 rounded-xl border border-white/10 shadow-lg"
            style={{
              background: `linear-gradient(150deg, ${activeTheme.hex}, ${activeTheme.secondaryHex} 55%, ${activeTheme.bgSurface})`,
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-lg font-extrabold">Pad2PS Launcher Beta</p>
            <p
              className="mt-1 text-xs"
              style={{ color: activeTheme.isLight ? '#57708A' : '#9B9BAA' }}
            >
              {activeTheme.subtitle}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-4 py-1.5 text-xs font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme.hex}, ${activeTheme.secondaryHex})`,
                }}
              >
                {t('play')}
              </span>
              <span
                className="rounded-full border px-4 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: activeTheme.isLight
                    ? 'rgba(15,23,42,0.15)'
                    : 'rgba(255,255,255,0.18)',
                }}
              >
                Big Picture
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AccentControl({
  settings,
  t,
  onChange,
}: {
  settings: AppSettings;
  t: (key: string) => string;
  onChange: (next: AppSettings) => void;
}) {
  const theme = getTheme(settings.theme);
  const effective = isHexColor(settings.accent) ? settings.accent : theme.hex;
  const selectedPreset = settings.accent.toLowerCase();

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-spatial="true"
          aria-pressed={!settings.accent}
          onClick={() => onChange({ ...settings, accent: '' })}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            !settings.accent
              ? 'border-[var(--accent)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t('setting.accent.default')}
        </button>
        {ACCENT_PRESETS.map((hex) => {
          const selected = Boolean(settings.accent) && selectedPreset === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              data-spatial="true"
              aria-label={hex}
              aria-pressed={selected}
              onClick={() => onChange({ ...settings, accent: hex })}
              className="h-9 w-9 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                background: hex,
                borderColor: selected ? 'var(--text-primary)' : 'transparent',
                boxShadow: selected ? `0 0 0 2px var(--bg-surface)` : undefined,
              }}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="color"
            data-spatial="true"
            value={effective}
            aria-label={t('setting.accent.custom')}
            onChange={(event) => onChange({ ...settings, accent: event.target.value })}
            className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-transparent p-0.5"
          />
          <span>{t('setting.accent.custom')}</span>
        </label>
        <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
          {effective.toUpperCase()}
          {settings.accent ? '' : ` (${t('setting.accent.default')})`}
        </span>
      </div>
    </div>
  );
}

function ConnectedControllers({ t }: { t: (key: string) => string }) {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    const read = () => {
      if (typeof navigator.getGamepads !== 'function') return;
      const pads = Array.from(navigator.getGamepads()).filter((pad) => pad?.connected);
      setNames(pads.map((pad) => pad?.id ?? 'Controle'));
    };
    read();
    const timer = window.setInterval(read, 600);
    window.addEventListener('gamepadconnected', read);
    window.addEventListener('gamepaddisconnected', read);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('gamepadconnected', read);
      window.removeEventListener('gamepaddisconnected', read);
    };
  }, []);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-4">
      <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
        {names.length} {t('controller.connectedCount')}
      </p>
      {names.length === 0 ? (
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('controller.none')}</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {names.map((name, index) => (
            <li key={`${name}-${index}`} className="truncate text-sm text-[var(--text-primary)]">
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PlaceholderCard({
  titleKey,
  descKey,
  t,
}: {
  titleKey: string;
  descKey: string;
  t: (key: string) => string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent)]">
          <Sparkles size={18} />
        </span>
        <div>
          <span className="font-mono-tech inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]" style={{ background: 'rgba(var(--accent-rgb), 0.14)' }}>
            {t(titleKey)}
          </span>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{t(descKey)}</p>
        </div>
      </div>
    </div>
  );
}

function MetadataPriorityPanel({
  settings,
  t,
  onChange,
}: {
  settings: AppSettings;
  t: (key: string) => string;
  onChange: (next: AppSettings) => void;
}) {
  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= settings.metadataPriority.length) return;
    const priority = [...settings.metadataPriority];
    [priority[index], priority[nextIndex]] = [priority[nextIndex], priority[index]];
    onChange({ ...settings, metadataPriority: priority });
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        {t('metadata.priorityTitle')}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('metadata.priorityHint')}
      </p>
      <ol className="mt-4 space-y-2">
        {settings.metadataPriority.map((source, index) => (
          <li
            key={source}
            className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 p-3"
          >
            <span className="font-mono-tech grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--bg-elevated)] text-xs font-bold text-[var(--accent)]">
              {index + 1}
            </span>
            <span className="flex-1 font-semibold text-[var(--text-primary)]">
              {t(`metadata.source.${source}`)}
            </span>
            <button
              type="button"
              data-spatial="true"
              aria-label={`${t('metadata.moveUp')}: ${t(`metadata.source.${source}`)}`}
              disabled={index === 0}
              onClick={() => move(index, -1)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] disabled:opacity-35"
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              data-spatial="true"
              aria-label={`${t('metadata.moveDown')}: ${t(`metadata.source.${source}`)}`}
              disabled={index === settings.metadataPriority.length - 1}
              onClick={() => move(index, 1)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] disabled:opacity-35"
            >
              <ChevronDown size={16} />
            </button>
          </li>
        ))}
      </ol>
      {JSON.stringify(settings.metadataPriority) !==
        JSON.stringify(DEFAULT_SETTINGS.metadataPriority) && (
        <button
          type="button"
          data-spatial="true"
          onClick={() =>
            onChange({
              ...settings,
              metadataPriority: [...DEFAULT_SETTINGS.metadataPriority],
            })
          }
          className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
        >
          {t('metadata.restorePriority')}
        </button>
      )}
      <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        {t('metadata.providersHint')}
      </p>
    </div>
  );
}

function RemovedGamesPanel({
  games,
  t,
  onRestore,
}: {
  games: Game[];
  t: (key: string) => string;
  onRestore: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        {t('removed.title')}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('removed.desc')}
      </p>
      {games.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
          {t('removed.empty')}
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {games.map((game) => (
            <li
              key={game.id}
              className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 p-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-[var(--text-primary)]">
                  {game.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
                  {game.platformLabel}{game.genre ? ` · ${game.genre}` : ''}
                </span>
              </span>
              <button
                type="button"
                data-spatial="true"
                onClick={() => onRestore(game.id)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                {t('removed.restore')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IntegrationsPanel({ t }: { t: (key: string) => string }) {
  const items = [
    { nameKey: 'integration.steam', descKey: 'integration.steam.desc' },
    { nameKey: 'integration.retro', descKey: 'integration.retro.desc' },
    { nameKey: 'integration.discord', descKey: 'integration.discord.desc' },
  ];

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div
          key={item.nameKey}
          className="flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {t(item.nameKey)}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t(item.descKey)}</p>
          </div>
          <span className="font-mono-tech w-fit shrink-0 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t('integration.planned')}
          </span>
        </div>
      ))}
    </div>
  );
}

function BackupPanel({
  settings,
  t,
  onImport,
}: {
  settings: AppSettings;
  t: (key: string) => string;
  onImport: (next: AppSettings) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; key: string } | null>(null);

  const handleExport = () => {
    const payload = {
      app: 'pad2ps-launcher-beta',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'pad2ps-beta-configuracoes.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage({ kind: 'ok', key: 'data.exported' });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const candidate =
        parsed && typeof parsed === 'object' && 'settings' in parsed
          ? (parsed as { settings: unknown }).settings
          : parsed;
      onImport(normalizeSettings(candidate));
      setMessage({ kind: 'ok', key: 'data.imported' });
    } catch {
      setMessage({ kind: 'error', key: 'data.importError' });
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        {t('data.backup.title')}
      </h3>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('data.backup.desc')}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          data-spatial="true"
          onClick={handleExport}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
        >
          <Download size={16} />
          <span>{t('data.export')}</span>
        </button>
        <button
          type="button"
          data-spatial="true"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <Upload size={16} />
          <span>{t('data.import')}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>
      {message && (
        <p
          className={`mt-3 text-sm ${
            message.kind === 'error' ? 'text-red-400' : 'text-[var(--accent)]'
          }`}
        >
          {t(message.key)}
        </p>
      )}
    </div>
  );
}

function FoldersPanel({
  t,
  folders,
  onFoldersChange,
}: {
  t: (key: string) => string;
  folders: string[];
  onFoldersChange: (next: string[]) => void;
}) {
  const [pathInput, setPathInput] = useState('');
  const [error, setError] = useState(false);
  const canPick = Boolean(window.pad2ps?.chooseFolder);

  const addFolder = async () => {
    if (canPick) {
      const result = await window.pad2ps?.chooseFolder();
      if (result?.path) onFoldersChange([...folders, result.path]);
      return;
    }
    const value = pathInput.trim();
    if (!value) {
      setError(true);
      return;
    }
    onFoldersChange([...folders, value]);
    setPathInput('');
    setError(false);
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        {t('library.folders.title')}
      </h3>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('library.folders.desc')}
      </p>

      {folders.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
          {t('library.folders.empty')}
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {folders.map((folder) => (
            <li
              key={folder}
              className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/45 px-3 py-2"
            >
              <Folder size={15} className="shrink-0 text-[var(--accent)]" />
              <span className="font-mono-tech min-w-0 flex-1 truncate text-xs text-[var(--text-primary)]">
                {folder}
              </span>
              <button
                type="button"
                data-spatial="true"
                aria-label={`${t('library.folders.remove')}: ${folder}`}
                title={t('library.folders.remove')}
                onClick={() => onFoldersChange(folders.filter((item) => item !== folder))}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-red-400/60 hover:text-red-400"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {canPick ? (
          <button
            type="button"
            data-spatial="true"
            onClick={addFolder}
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
          >
            <FolderPlus size={16} />
            <span>{t('library.folders.add')}</span>
          </button>
        ) : (
          <>
            <input
              data-spatial="true"
              data-bp-text-input="true"
              type="text"
              value={pathInput}
              onChange={(event) => setPathInput(event.target.value)}
              placeholder={t('library.folders.pathPlaceholder')}
              aria-label={t('library.folders.pathPlaceholder')}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/60 px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              data-spatial="true"
              onClick={addFolder}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              <FolderPlus size={16} />
              <span>{t('library.folders.add')}</span>
            </button>
          </>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{t('library.folders.pathPlaceholder')}</p>}
    </div>
  );
}

function ScannerPanel({
  t,
  onScan,
  onImportPad2ps,
}: {
  t: (key: string) => string;
  onScan: () => Promise<ScanSummary>;
  onImportPad2ps: (raw: unknown) => ImportSummary;
}) {
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<ScanSummary | null>(null);
  const [importMessage, setImportMessage] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const runScan = async () => {
    if (running) return;
    setRunning(true);
    setSummary(null);
    try {
      const result = await onScan();
      setSummary(result);
    } finally {
      setRunning(false);
    }
  };

  const onImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const result = onImportPad2ps(parsed);
      if (result.ok) {
        setImportMessage({
          kind: 'ok',
          text: t('library.scanner.importResult')
            .replace('{total}', String(result.total))
            .replace('{added}', String(result.added))
            .replace('{updated}', String(result.updated)),
        });
      } else {
        setImportMessage({ kind: 'error', text: t(result.messageKey ?? 'library.scanner.importError') });
      }
    } catch {
      setImportMessage({ kind: 'error', text: t('library.scanner.importError') });
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('library.scanner.title')}
        </h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('library.scanner.desc')}
        </p>
        <div className="mt-4">
          <button
            type="button"
            data-spatial="true"
            onClick={runScan}
            disabled={running}
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] disabled:cursor-wait disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
          >
            <RefreshCw size={16} className={running ? 'animate-spin' : ''} />
            <span>{running ? t('library.scanner.running') : t('library.scanner.run')}</span>
          </button>
        </div>
        {summary && (
          <div className="mt-3 text-sm">
            {summary.ok ? (
              <p className="text-[var(--accent)]">
                {t('library.scanner.result')
                  .replace('{total}', String(summary.total))
                  .replace('{added}', String(summary.added))
                  .replace('{updated}', String(summary.updated))}
              </p>
            ) : (
              summary.messageKey && (
                <p className="text-red-400">{t(summary.messageKey)}</p>
              )
            )}
            {summary.errors.length > 0 && (
              <div className="mt-2 text-xs text-[var(--text-secondary)]">
                <p>{t('library.scanner.errors')}</p>
                <ul className="mt-1 list-disc pl-5">
                  {summary.errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('library.scanner.importTitle')}
        </h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('library.scanner.importDesc')}
        </p>
        <div className="mt-4">
          <button
            type="button"
            data-spatial="true"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
          >
            <Upload size={16} />
            <span>{t('library.scanner.importButton')}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={onImportFile}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
        {importMessage && (
          <p
            className={`mt-3 text-sm ${
              importMessage.kind === 'error' ? 'text-red-400' : 'text-[var(--accent)]'
            }`}
          >
            {importMessage.text}
          </p>
        )}
      </div>
    </div>
  );
}

function StoragePanel({ t }: { t: (key: string) => string }) {
  const [size, setSize] = useState(0);

  useEffect(() => {
    try {
      const settingsRaw = localStorage.getItem(STORAGE_KEY) ?? '';
      const libraryRaw = localStorage.getItem(LIBRARY_KEY) ?? '';
      setSize(new Blob([settingsRaw, libraryRaw]).size);
    } catch {
      setSize(0);
    }
  }, []);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('data.storage.title')}
        </h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('data.storage.desc')}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/50 p-3">
            <dt className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
              {t('data.storage.key')}
            </dt>
            <dd className="font-mono-tech mt-1 space-y-0.5 text-xs text-[var(--text-primary)]">
              <div className="truncate">{STORAGE_KEY}</div>
              <div className="truncate">{LIBRARY_KEY}</div>
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/50 p-3">
            <dt className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
              {t('data.storage.size')}
            </dt>
            <dd className="font-mono-tech mt-1 text-xs text-[var(--text-primary)]">{size} B</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('data.storage.games')}
        </h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('data.storage.gamesDesc')}</p>
      </div>
    </div>
  );
}

function AboutPanel({ t }: { t: (key: string) => string }) {
  const platform = window.pad2ps?.isDesktop
    ? `${t('about.desktopMode')}${window.pad2ps.platform ? ` · ${window.pad2ps.platform}` : ''}`
    : t('about.browserMode');

  return (
    <div className="space-y-3">
      <div
        className="rounded-2xl border p-5"
        style={{
          borderColor: 'var(--border-subtle)',
          background: 'linear-gradient(135deg, rgba(var(--accent-rgb), 0.1), var(--bg-surface))',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
              Pad2PS Launcher Beta
            </p>
            <h3 className="font-display mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
              {t('about.version')} {APP_VERSION}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('about.free')}</p>
          </div>
          <span className="font-mono-tech rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
            {t('about.license')}: {t('about.licenseValue')}
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('about.stack')}
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('about.credits')}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('about.creditsText')}
        </p>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          data-spatial="true"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <ExternalLink size={15} />
          <span>{t('about.repoOpen')}</span>
        </a>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {t('about.info')}
        </h3>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">{t('about.platform')}</dt>
            <dd className="text-[var(--text-primary)]">{platform}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">{t('about.phase')}</dt>
            <dd className="text-[var(--text-primary)]">{t('about.phaseValue')}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">{t('about.license')}</dt>
            <dd className="text-[var(--text-primary)]">{t('about.licenseValue')}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Folder size={14} />
          <span>{t('about.repo')}</span>
        </div>
      </div>
    </div>
  );
}
