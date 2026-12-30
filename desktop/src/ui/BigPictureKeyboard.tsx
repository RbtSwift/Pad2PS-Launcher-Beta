import { ArrowDown, ArrowUp, Delete, Space, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BigPictureKeyboardProps {
  activeInput: HTMLInputElement | HTMLTextAreaElement;
  t: (key: string) => string;
  onClose: () => void;
}

const LETTER_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const SYMBOLS = ['.', ',', '-', '_', '/', '\\', ':', ';', '@', '#'];

function writeInput(
  input: HTMLInputElement | HTMLTextAreaElement,
  operation: string,
) {
  if (!input.isConnected) return;
  const value = input.value;
  let start = value.length;
  let end = value.length;

  try {
    start = input.selectionStart ?? value.length;
    end = input.selectionEnd ?? start;
  } catch {
    start = value.length;
    end = value.length;
  }

  let next = value;
  let cursor = start;
  if (operation === 'backspace') {
    if (start === end && start > 0) start -= 1;
    next = `${value.slice(0, start)}${value.slice(end)}`;
    cursor = start;
  } else if (operation === 'clear') {
    next = '';
    cursor = 0;
  } else {
    next = `${value.slice(0, start)}${operation}${value.slice(end)}`;
    cursor = start + operation.length;
  }

  const prototype = input instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype
    : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(input, next);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  try {
    input.setSelectionRange(cursor, cursor);
  } catch {
    // Number inputs do not support text selection.
  }
}

function moveToField(input: HTMLInputElement | HTMLTextAreaElement, direction: -1 | 1) {
  const fields = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-bp-text-input="true"]'),
  ).filter((field) => field.isConnected && field.getBoundingClientRect().width > 0);
  if (fields.length < 2) return;
  const currentIndex = fields.indexOf(input);
  if (currentIndex < 0) return;
  fields[(currentIndex + direction + fields.length) % fields.length]?.focus();
}

export function BigPictureKeyboard({ activeInput, t, onClose }: BigPictureKeyboardProps) {
  const [uppercase, setUppercase] = useState(false);
  const [showSymbols, setShowSymbols] = useState(activeInput.type === 'number');

  useEffect(() => {
    setShowSymbols(activeInput.type === 'number');
  }, [activeInput]);

  const keyButton = (key: string, index: number) => (
    <button
      key={`${key}-${index}`}
      type="button"
      data-spatial-keyboard="true"
      data-spatial-default={index === 0 && !showSymbols ? 'true' : undefined}
      aria-label={key}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => writeInput(activeInput, key)}
      className="min-h-10 min-w-9 rounded-lg border border-white/15 bg-white/10 px-2 text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/20"
    >
      {key}
    </button>
  );

  return (
    <section
      data-bigpicture-keyboard="true"
      className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-h-[45vh] max-w-5xl overflow-y-auto rounded-2xl border border-white/20 bg-[#111119]/95 p-3 shadow-2xl backdrop-blur-xl sm:inset-x-6 sm:p-4"
      aria-label={t('keyboard.title')}
    >
      <div className="mb-2 flex items-center gap-2">
        <p className="font-mono-tech min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65">
          {t('keyboard.title')} · {activeInput.getAttribute('aria-label') || activeInput.id || ''}
        </p>
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-label={t('keyboard.previousField')}
          title={t('keyboard.previousField')}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => moveToField(activeInput, -1)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/10 text-white"
        >
          <ArrowUp size={16} />
        </button>
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-label={t('keyboard.nextField')}
          title={t('keyboard.nextField')}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => moveToField(activeInput, 1)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/10 text-white"
        >
          <ArrowDown size={16} />
        </button>
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-label={t('keyboard.close')}
          title={t('keyboard.close')}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/10 text-white"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-pressed={showSymbols}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setShowSymbols((value) => !value)}
          className="min-h-10 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
        >
          {showSymbols ? 'ABC' : '123'}
        </button>
        {(showSymbols ? '1234567890'.split('') : LETTER_ROWS[0].split('')).map(keyButton)}
      </div>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
        {(showSymbols ? SYMBOLS : LETTER_ROWS[1].split('')).map(keyButton)}
      </div>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-pressed={uppercase}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setUppercase((value) => !value)}
          className="min-h-10 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
        >
          Aa
        </button>
        {(showSymbols ? ['!', '?', '+', '=', '%', '&', '(', ')'] : LETTER_ROWS[2].split('')).map((key, index) =>
          keyButton(uppercase ? key : key.toLowerCase(), index),
        )}
        <button
          type="button"
          data-spatial-keyboard="true"
          aria-label={t('keyboard.backspace')}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => writeInput(activeInput, 'backspace')}
          className="flex min-h-10 items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
        >
          <Delete size={15} />
          <span>{t('keyboard.backspace')}</span>
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
        <button
          type="button"
          data-spatial-keyboard="true"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => writeInput(activeInput, ' ')}
          className="flex min-h-10 min-w-36 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 text-xs font-semibold text-white"
        >
          <Space size={15} />
          <span>{t('keyboard.space')}</span>
        </button>
        <button
          type="button"
          data-spatial-keyboard="true"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => writeInput(activeInput, 'clear')}
          className="min-h-10 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
        >
          {t('keyboard.clear')}
        </button>
      </div>
    </section>
  );
}
