import { Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import type { CoverResult, CoverSource } from '@/core/models';

interface CoverPickerProps {
  title: string;
  consoleSystem?: string;
  coverUrl?: string;
  t: (key: string) => string;
  scope: 'modal' | 'form';
  onChange: (url: string, source: CoverSource | undefined) => void;
}

export function CoverPicker({ title, consoleSystem, coverUrl, t, scope, onChange }: CoverPickerProps) {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<CoverResult[]>([]);
  const [messageKey, setMessageKey] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState(coverUrl && !coverUrl.startsWith('data:') ? coverUrl : '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const spatial = scope === 'modal' ? { 'data-spatial-modal': 'true' } : { 'data-spatial-form': 'true' };

  const runSearch = async () => {
    if (!title.trim()) {
      setMessageKey('form.required');
      return;
    }
    if (!window.pad2ps?.searchCovers) {
      setMessageKey('cover.error');
      return;
    }
    setSearching(true);
    setMessageKey(null);
    setResults([]);
    try {
      const response = await window.pad2ps.searchCovers(title.trim(), consoleSystem);
      setResults(response.results ?? []);
      if (response.missingKey && (response.results?.length ?? 0) === 0) {
        setMessageKey('cover.missingKey');
      } else if ((response.results?.length ?? 0) === 0) {
        setMessageKey('cover.noResults');
      }
    } catch {
      setMessageKey('cover.error');
    } finally {
      setSearching(false);
    }
  };

  const chooseUpload = async () => {
    setMessageKey(null);
    if (window.pad2ps?.chooseImage) {
      const result = await window.pad2ps.chooseImage();
      if (result.dataUrl) {
        onChange(result.dataUrl, 'manual');
        setUrlInput('');
      } else if (result.error) {
        setMessageKey('cover.uploadError');
      }
      return;
    }
    fileInputRef.current?.click();
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setMessageKey('cover.uploadError');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange(reader.result, 'manual');
    };
    reader.onerror = () => setMessageKey('cover.uploadError');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const applyUrl = () => {
    const value = urlInput.trim();
    if (!value) return;
    onChange(value, 'manual');
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/40 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-24 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          {coverUrl ? (
            <img src={coverUrl} alt={t('cover.title')} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-[var(--text-secondary)]">
              <ImageIcon size={20} />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{t('cover.title')}</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('cover.none')}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              {...spatial}
              onClick={() => {
                setOpen((previous) => !previous);
                if (!open) {
                  setUrlInput(coverUrl && !coverUrl.startsWith('data:') ? coverUrl : '');
                }
              }}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Search size={13} />
              <span>{open ? t('cover.hideFinder') : t('cover.find')}</span>
            </button>
            <button
              type="button"
              {...spatial}
              onClick={chooseUpload}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Upload size={13} />
              <span>{t('cover.upload')}</span>
            </button>
            {coverUrl && (
              <button
                type="button"
                {...spatial}
                onClick={() => onChange('', undefined)}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-red-400"
              >
                <X size={13} />
                <span>{t('cover.remove')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={onFileChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {open && (
        <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              {...spatial}
              onClick={runSearch}
              disabled={searching}
              className="flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white transition-transform hover:scale-[1.03] disabled:cursor-wait disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              {searching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
              <span>{searching ? t('cover.searching') : t('cover.find')}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              {...spatial}
              type="url"
              data-bp-text-input="true"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder={t('cover.url')}
              aria-label={t('cover.url')}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              {...spatial}
              onClick={applyUrl}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              {t('cover.urlApply')}
            </button>
          </div>

          {messageKey && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t(messageKey)}</p>
          )}

          {results.length > 0 && (
            <div>
              <p className="font-mono-tech mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                {t('cover.results')} · {results.length}
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {results.map((result) => (
                  <button
                    key={result.url}
                    type="button"
                    {...spatial}
                    aria-label={`${t('cover.use')} (${result.source})`}
                    onClick={() => {
                      onChange(result.url, result.source);
                      setOpen(false);
                    }}
                    className="overflow-hidden rounded-xl border border-[var(--border-subtle)] transition-transform hover:-translate-y-0.5 hover:border-[var(--accent)]"
                    style={{ aspectRatio: '2 / 3' }}
                  >
                    <img
                      src={result.thumb || result.url}
                      alt={title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
