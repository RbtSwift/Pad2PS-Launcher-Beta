import { useCallback, useEffect, useRef } from 'react';
import type { ControllerButtonMap } from '@/core/models';
import { soundEngine } from '@/services/sound';

type Direction = 'up' | 'down' | 'left' | 'right';

interface SpatialNavigationOptions {
  /** Ativa setas, Enter e Backspace do teclado (Big Picture). O controle funciona sempre. */
  keyboard: boolean;
  /** Seletor dos elementos navegáveis da camada atual (tela ou modal). */
  scopeSelector: string;
  buttonMap?: ControllerButtonMap;
  onBack?: () => void;
  onGuide?: () => void;
  /** Retorna true quando a entrada foi consumida, como ao despertar a proteção de tela. */
  onActivity?: () => boolean;
}

const ACTION_BUTTONS = { confirm: 0, back: 1, guide: 16, altGuide: 17 } as const;
const DPAD = { up: 12, down: 13, left: 14, right: 15 } as const;
const STICK_DEADZONE = 0.55;
const FIRST_REPEAT_DELAY = 340;
const REPEAT_INTERVAL = 150;

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  );
}

/**
 * Navegação espacial para Big Picture e controle:
 * - teclado (opcional): setas, Enter, Escape/Backspace
 * - controle: D-pad e analógico esquerdo para mover, confirmar, voltar e Guide
 * O foco visual é o foco real do navegador, então leitores de tela e teclado continuam funcionando.
 */
export function useSpatialNavigation({
  keyboard,
  scopeSelector,
  buttonMap,
  onBack,
  onGuide,
  onActivity,
}: SpatialNavigationOptions) {
  const keyboardRef = useRef(keyboard);
  const scopeRef = useRef(scopeSelector);
  const buttonMapRef = useRef<ControllerButtonMap>(
    buttonMap ?? { confirm: ACTION_BUTTONS.confirm, back: ACTION_BUTTONS.back, guide: ACTION_BUTTONS.guide },
  );
  const onBackRef = useRef(onBack);
  const onGuideRef = useRef(onGuide);
  const onActivityRef = useRef(onActivity);

  keyboardRef.current = keyboard;
  scopeRef.current = scopeSelector;
  buttonMapRef.current = buttonMap ?? {
    confirm: ACTION_BUTTONS.confirm,
    back: ACTION_BUTTONS.back,
    guide: ACTION_BUTTONS.guide,
  };
  onBackRef.current = onBack;
  onGuideRef.current = onGuide;
  onActivityRef.current = onActivity;

  const getItems = useCallback((): HTMLElement[] => {
    return Array.from(document.querySelectorAll<HTMLElement>(scopeRef.current)).filter((el) => {
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return false;
      if (el.getAttribute('aria-hidden') === 'true') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
  }, []);

  const focusElement = useCallback((el: HTMLElement, scroll = true) => {
    el.focus({ preventScroll: true });
    if (scroll) el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, []);

  const getDefaultItem = useCallback((items: HTMLElement[]): HTMLElement | undefined => {
    return items.find((el) => el.hasAttribute('data-spatial-default')) ?? items[0];
  }, []);

  const move = useCallback(
    (direction: Direction) => {
      const items = getItems();
      if (items.length === 0) return;

      const active = document.activeElement;
      const current =
        active instanceof HTMLElement && items.includes(active)
          ? active
          : getDefaultItem(items);
      if (!current) return;

      const currentRect = current.getBoundingClientRect();
      const currentX = currentRect.left + currentRect.width / 2;
      const currentY = currentRect.top + currentRect.height / 2;

      let best: HTMLElement | null = null;
      let bestScore = Number.POSITIVE_INFINITY;

      for (const el of items) {
        if (el === current) continue;
        const rect = el.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const dx = x - currentX;
        const dy = y - currentY;

        let primary = 0;
        let perpendicular = 0;

        if (direction === 'right') {
          if (dx <= 6) continue;
          primary = dx;
          perpendicular = Math.abs(dy);
        } else if (direction === 'left') {
          if (dx >= -6) continue;
          primary = Math.abs(dx);
          perpendicular = Math.abs(dy);
        } else if (direction === 'down') {
          if (dy <= 6) continue;
          primary = dy;
          perpendicular = Math.abs(dx);
        } else {
          if (dy >= -6) continue;
          primary = Math.abs(dy);
          perpendicular = Math.abs(dx);
        }

        const score = primary + perpendicular * 2.2;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }

      if (best) {
        focusElement(best);
        soundEngine.play('navigate');
      } else if (!(active instanceof HTMLElement && items.includes(active))) {
        const fallback = getDefaultItem(items);
        if (fallback) focusElement(fallback);
      }
    },
    [focusElement, getDefaultItem, getItems],
  );

  const clickFocused = useCallback(() => {
    const items = getItems();
    if (items.length === 0) return;
    const active = document.activeElement;
    const target =
      active instanceof HTMLElement && items.includes(active)
        ? active
        : getDefaultItem(items);
    target?.click();
  }, [getDefaultItem, getItems]);

  // Recoloca o foco se uma mudança de layout ou filtro remover o item focado.
  useEffect(() => {
    let frame = 0;
    const focusAvailableItem = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const items = getItems();
        if (items.length === 0) return;
        const active = document.activeElement;
        if (active instanceof HTMLElement && items.includes(active)) return;
        const target = getDefaultItem(items);
        if (target) focusElement(target, false);
      });
    };
    focusAvailableItem();
    const observer = new MutationObserver(focusAvailableItem);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'aria-hidden'],
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [scopeSelector, keyboard, focusElement, getDefaultItem, getItems]);

  // Teclado.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (onActivityRef.current?.()) {
        event.preventDefault();
        return;
      }

      const key = event.key;
      const typing = isTypingTarget(event.target);

      if (key === 'Escape' || (key === 'Backspace' && keyboardRef.current && !typing)) {
        if (!typing) {
          event.preventDefault();
          onBackRef.current?.();
        } else if (key === 'Escape') {
          event.preventDefault();
          if (keyboardRef.current) onBackRef.current?.();
          else (event.target as HTMLElement).blur();
        }
        return;
      }

      if (typing) return;
      if (!keyboardRef.current) return;

      const direction: Direction | null =
        key === 'ArrowUp'
          ? 'up'
          : key === 'ArrowDown'
            ? 'down'
            : key === 'ArrowLeft'
              ? 'left'
              : key === 'ArrowRight'
                ? 'right'
                : null;

      if (direction) {
        event.preventDefault();
        move(direction);
        return;
      }

      if (key === 'Enter' && !event.repeat) {
        const items = getItems();
        const active = document.activeElement;
        if (active instanceof HTMLElement && items.includes(active)) {
          event.preventDefault();
          soundEngine.play('confirm');
          active.click();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [getItems, move]);

  // Controle (Gamepad API).
  useEffect(() => {
    let raf = 0;
    let previousButtons: boolean[] = [];
    let lastDirection = { x: 0, y: 0 };
    let nextMoveAt = 0;
    let suppressUntilNeutral = false;

    const poll = () => {
      raf = requestAnimationFrame(poll);

      const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((item) => item && item.connected);
      if (!pad) {
        previousButtons = [];
        lastDirection = { x: 0, y: 0 };
        suppressUntilNeutral = false;
        return;
      }

      const buttons = pad.buttons;
      const pressed = (index: number) => Boolean(buttons[index]?.pressed);
      const justPressed = (index: number) => pressed(index) && !previousButtons[index];
      const hasInput =
        buttons.some((button) => Boolean(button?.pressed)) ||
        pad.axes.some((axis) => Math.abs(axis) > STICK_DEADZONE);

      if (hasInput && onActivityRef.current?.()) suppressUntilNeutral = true;
      if (suppressUntilNeutral) {
        previousButtons = buttons.map((button) => Boolean(button?.pressed));
        lastDirection = { x: 0, y: 0 };
        if (!hasInput) suppressUntilNeutral = false;
        return;
      }

      let dx = 0;
      let dy = 0;
      if (pressed(DPAD.left)) dx -= 1;
      if (pressed(DPAD.right)) dx += 1;
      if (pressed(DPAD.up)) dy -= 1;
      if (pressed(DPAD.down)) dy += 1;

      const axisX = pad.axes[0] ?? 0;
      const axisY = pad.axes[1] ?? 0;
      if (!dx && Math.abs(axisX) > STICK_DEADZONE) dx = axisX > 0 ? 1 : -1;
      if (!dy && Math.abs(axisY) > STICK_DEADZONE) dy = axisY > 0 ? 1 : -1;

      if (dx !== 0 || dy !== 0) {
        const sameDirection = dx === lastDirection.x && dy === lastDirection.y;
        const now = performance.now();
        if (!sameDirection || now >= nextMoveAt) {
          if (dx !== 0) move(dx > 0 ? 'right' : 'left');
          else move(dy > 0 ? 'down' : 'up');
          nextMoveAt = now + (sameDirection ? REPEAT_INTERVAL : FIRST_REPEAT_DELAY);
          lastDirection = { x: dx, y: dy };
        }
      } else {
        lastDirection = { x: 0, y: 0 };
      }

      const mapping = buttonMapRef.current;
      if (justPressed(mapping.confirm)) {
        soundEngine.play('confirm');
        clickFocused();
      }
      if (justPressed(mapping.back)) {
        soundEngine.play('back');
        onBackRef.current?.();
      }
      if (justPressed(mapping.guide) || justPressed(ACTION_BUTTONS.altGuide)) {
        onGuideRef.current?.();
      }

      previousButtons = buttons.map((button) => Boolean(button?.pressed));
    };

    raf = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(raf);
  }, [clickFocused, move]);
}
