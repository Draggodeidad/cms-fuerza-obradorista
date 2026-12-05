<script lang="ts">
  /** Al recibir session-expired con cambios, abrir con userId, resourceKey y solo
   * campos de contenido elegidos uno a uno; nunca pasar el formulario entero ni datos sensibles.
   * Tras iniciar sesión con la misma cuenta, el formulario puede reintentar el guardado. */
  import { tick } from 'svelte';
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import { resolve } from '$app/paths';
  import { readSession } from '$lib/session/read-session';
  import { saveDraft, type DraftContent } from '$lib/drafts';
  import * as Dialog from '$lib/components/ui/dialog';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    open = $bindable(false),
    userId,
    resourceKey,
    value,
  }: {
    open?: boolean;
    userId: string;
    resourceKey: string;
    value: DraftContent;
  } = $props();
  let draftError = $state(false);
  let checking = $state(false);
  let result = $state<'idle' | 'missing' | 'other' | 'error' | 'success'>(
    'idle',
  );
  $effect(() => {
    if (open) draftError = saveDraft(userId, resourceKey, value) !== 'saved';
  });
  $effect(() => {
    if (!open) result = 'idle';
  });
  async function checkSession() {
    if (!open || checking) return;
    checking = true;
    result = 'idle';
    try {
      const user = await readSession(fetch);
      if (!user) result = 'missing';
      else if (user.id !== userId) result = 'other';
      else {
        result = 'success';
        await new Promise<void>((resolve) => setTimeout(resolve, 700));
        open = false;
      }
    } catch {
      result = 'error';
    } finally {
      checking = false;
    }
  }
  let dialogEl = $state<HTMLElement | null>(null);
  let lastFocused: HTMLElement | null = null;
  let trigger: HTMLElement | null = null;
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
  $effect(() => {
    const onFocusIn = (event: FocusEvent) => {
      if (open) return;
      const target = event.target;
      if (isTrackable(target) && !dialogEl?.contains(target)) {
        lastFocused = target;
      }
    };
    document.addEventListener('focusin', onFocusIn, true);
    return () => document.removeEventListener('focusin', onFocusIn, true);
  });
  function rememberFocus() {
    const active = document.activeElement;
    if (isTrackable(active) && !dialogEl?.contains(active)) {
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
</script>

<svelte:window onfocus={checkSession} />
<Dialog.Root bind:open>
  <Dialog.Content
    bind:ref={dialogEl}
    fullscreen
    onOpenAutoFocus={rememberFocus}
    onCloseAutoFocus={restoreFocus}
    aria-busy={checking}
  >
    <Dialog.Header>
      <Dialog.Title>{t.sessionTitle}</Dialog.Title><Dialog.Description>
        {t.sessionDescription}
      </Dialog.Description>
    </Dialog.Header>
    {#if draftError}<p role="alert" class="flex items-start gap-sm text-error">
        <CircleAlert aria-hidden="true" />{t.draftError}
      </p>{/if}
    <p role="status" class="min-h-touch-target text-body-sm">
      {result === 'success'
        ? t.sessionSuccess
        : checking
          ? t.sessionChecking
          : result === 'missing'
            ? t.sessionMissing
            : result === 'other'
              ? t.sessionOther
              : result === 'error'
                ? t.sessionError
                : ''}
    </p>
    <Dialog.Footer>
      <Button variant="outline" disabled={checking} onclick={checkSession}>
        {t.sessionRetry}
      </Button><Button
        href={resolve('/admin/login')}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.login}
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
