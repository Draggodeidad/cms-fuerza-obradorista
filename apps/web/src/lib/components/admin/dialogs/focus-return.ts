import { tick } from 'svelte';

function isTrackable(el: unknown): el is HTMLElement {
  return (
    el instanceof HTMLElement &&
    el !== document.body &&
    el !== document.documentElement &&
    el.isConnected
  );
}

function isFocusable(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) {
    return false;
  }
  return !el.closest('[inert], :disabled');
}

function focusFallback() {
  const main = document.querySelector('main');
  if (
    main instanceof HTMLElement &&
    (main.hasAttribute('tabindex') || main.tabIndex >= 0)
  ) {
    main.focus();
  }
}

/**
 * Conserva el último elemento enfocable previo a la apertura del diálogo
 * cuando `document.activeElement` cayó a `body` (p. ej. al deshabilitarse el disparador),
 * y restaura el foco al cerrar.
 */
export function createFocusReturn(
  getOpen: () => boolean,
  getDialogEl: () => HTMLElement | null,
) {
  let lastFocused: HTMLElement | null = null;
  let trigger: HTMLElement | null = null;

  function trackFocus() {
    const onFocusIn = (event: FocusEvent) => {
      if (getOpen()) return;
      const target = event.target;
      if (isTrackable(target) && !getDialogEl()?.contains(target)) {
        lastFocused = target;
      }
    };
    document.addEventListener('focusin', onFocusIn, true);
    return () => document.removeEventListener('focusin', onFocusIn, true);
  }

  function rememberFocus() {
    const active = document.activeElement;
    if (isTrackable(active) && !getDialogEl()?.contains(active)) {
      trigger = active;
    } else if (lastFocused?.isConnected) {
      trigger = lastFocused;
    } else {
      trigger = null;
    }
  }

  function restoreFocus(event: Event) {
    const target = trigger;
    if (!target) return;
    event.preventDefault();
    if (isFocusable(target)) {
      target.focus();
      return;
    }
    void tick().then(() => {
      if (isFocusable(target)) target.focus();
      else focusFallback();
    });
  }

  return { trackFocus, rememberFocus, restoreFocus };
}
