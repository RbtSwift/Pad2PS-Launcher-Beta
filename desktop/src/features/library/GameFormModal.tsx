import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CoverSource, Game, Platform } from '@/core/models';
import { accentsForTitle, makeId, parseArgsLine } from '@/core/library';
import { CoverPicker } from '@/features/library/CoverPicker';

const PLATFORMS: Platform[] = ['Steam', 'Epic', 'GOG', 'Lutris', 'Emulador', 'Outro'];

const PLATFORM_LABELS: Record<Platform, string> = {
  Steam: 'Steam',
  Epic: 'Epic',
  GOG: 'GOG',
  Lutris: 'Lutris',
  Emulador: 'Emulador',
  Outro: 'Outro (manual)',
};

interface GameFormModalProps {
  initial: Game | null;
  t: (key: string) => string;
  onSave: (game: Game, isNew: boolean) => void;
  onCancel: () => void;
}

const inputClass =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/60 px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)]';
const labelClass = 'font-mono-tech mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]';

export function GameFormModal({ initial, t, onSave, onCancel }: GameFormModalProps) {
  const isNew = initial === null;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [platform, setPlatform] = useState<Platform>(initial?.platform ?? 'Outro');
  const [genre, setGenre] = useState(initial?.genre ?? '');
  const [year, setYear] = useState(initial && initial.releaseYear > 0 ? String(initial.releaseYear) : '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [command, setCommand] = useState(initial?.command ?? '');
  const [args, setArgs] = useState(initial?.args.join(' ') ?? '');
  const [workingDir, setWorkingDir] = useState(initial?.workingDir ?? '');
  const [launchUrl, setLaunchUrl] = useState(initial?.launchUrl ?? '');
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? '');
  const [coverSource, setCoverSource] = useState<CoverSource | undefined>(initial?.coverSource);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorKey('form.required');
      return;
    }
    const yearNumber = Number.parseInt(year, 10);
    const releaseYear = Number.isFinite(yearNumber) && yearNumber > 0 ? yearNumber : 0;
    const cleanCommand = command.trim();
    const cleanArgs = parseArgsLine(args);
    const cleanUrl = launchUrl.trim();
    const cleanCover = coverUrl.trim();

    if (initial) {
      onSave(
        {
          ...initial,
          title: cleanTitle,
          platform,
          platformLabel:
            platform === initial.platform
              ? initial.platformLabel || PLATFORM_LABELS[platform]
              : PLATFORM_LABELS[platform],
          genre: genre.trim(),
          releaseYear,
          description: description.trim(),
          command: cleanCommand,
          args: cleanArgs,
          workingDir: workingDir.trim() || undefined,
          launchUrl: cleanUrl || undefined,
          coverUrl: cleanCover || undefined,
          coverSource: cleanCover ? (coverSource ?? 'manual') : undefined,
        },
        false,
      );
      return;
    }

    const colors = accentsForTitle(cleanTitle);
    const id = makeId('game');
    onSave(
      {
        id,
        title: cleanTitle,
        platform,
        platformLabel: platform === 'Outro' ? 'Manual' : PLATFORM_LABELS[platform],
        genre: genre.trim(),
        releaseYear,
        favorite: false,
        hoursPlayed: 0,
        playCount: 0,
        addedAt: new Date().toISOString(),
        accent: colors.accent,
        accent2: colors.accent2,
        description: description.trim(),
        source: 'manual',
        sources: [{ type: 'manual', id, label: 'Manual' }],
        command: cleanCommand,
        args: cleanArgs,
        workingDir: workingDir.trim() || undefined,
        launchUrl: cleanUrl || undefined,
        coverUrl: cleanCover || undefined,
        coverSource: cleanCover ? (coverSource ?? 'manual') : undefined,
      },
      true,
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? t('form.addTitle') : t('form.editTitle')}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        onSubmit={submit}
        className="glass-panel animate-fade-up relative mx-auto w-full max-w-2xl rounded-3xl p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          data-spatial-form="true"
          onClick={onCancel}
          aria-label={t('game.cancel')}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <X size={16} />
        </button>

        <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
          {t('library.add')}
        </p>
        <h2 className="font-display mt-1 pr-10 text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          {isNew ? t('form.addTitle') : t('form.editTitle')}
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="game-title">
              {t('form.title')}
            </label>
            <input
              id="game-title"
              data-spatial-form="true"
              data-bp-text-input="true"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('form.titlePlaceholder')}
              className={inputClass}
              autoFocus
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="game-platform">
              {t('form.platform')}
            </label>
            <select
              id="game-platform"
              data-spatial-form="true"
              value={platform}
              onChange={(event) => setPlatform(event.target.value as Platform)}
              className={inputClass}
            >
              {PLATFORMS.map((item) => (
                <option key={item} value={item}>
                  {PLATFORM_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="game-genre">
                {t('form.genre')}
              </label>
              <input
                id="game-genre"
                data-spatial-form="true"
                data-bp-text-input="true"
                type="text"
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="game-year">
                {t('form.year')}
              </label>
              <input
                id="game-year"
                data-spatial-form="true"
                data-bp-text-input="true"
                type="number"
                min={1950}
                max={2100}
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="game-description">
              {t('form.description')}
            </label>
            <textarea
              id="game-description"
              data-spatial-form="true"
              data-bp-text-input="true"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="game-command">
              {t('form.command')}
            </label>
            <input
              id="game-command"
              data-spatial-form="true"
              data-bp-text-input="true"
              type="text"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              placeholder={t('form.commandPlaceholder')}
              className={`${inputClass} font-mono-tech text-xs`}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="game-args">
              {t('form.args')}
            </label>
            <input
              id="game-args"
              data-spatial-form="true"
              data-bp-text-input="true"
              type="text"
              value={args}
              onChange={(event) => setArgs(event.target.value)}
              placeholder={t('form.argsPlaceholder')}
              className={`${inputClass} font-mono-tech text-xs`}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="game-workdir">
              {t('form.workdir')}
            </label>
            <input
              id="game-workdir"
              data-spatial-form="true"
              data-bp-text-input="true"
              type="text"
              value={workingDir}
              onChange={(event) => setWorkingDir(event.target.value)}
              className={`${inputClass} font-mono-tech text-xs`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="game-launchurl">
              {t('form.launchUrl')}
            </label>
            <input
              id="game-launchurl"
              data-spatial-form="true"
              data-bp-text-input="true"
              type="text"
              value={launchUrl}
              onChange={(event) => setLaunchUrl(event.target.value)}
              placeholder={t('form.launchUrlPlaceholder')}
              className={`${inputClass} font-mono-tech text-xs`}
            />
          </div>

          <div className="sm:col-span-2">
            <CoverPicker
              title={title}
              consoleSystem={initial?.consoleSystem}
              coverUrl={coverUrl}
              t={t}
              scope="form"
              onChange={(url, source) => {
                setCoverUrl(url);
                setCoverSource(source);
              }}
            />
          </div>
        </div>

        {errorKey && <p className="mt-3 text-sm text-red-400">{t(errorKey)}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            data-spatial-form="true"
            onClick={onCancel}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
          >
            {t('game.cancel')}
          </button>
          <button
            type="button"
            data-spatial-form="true"
            data-spatial-default="true"
            onClick={() => submit()}
            className="rounded-full px-6 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.03]"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
          >
            {t('form.save')}
          </button>
        </div>
        {/* Evita recarregar a página ao apertar Enter em um campo de texto. */}
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </div>
  );
}
