<script lang="ts">
  import { tick } from 'svelte';
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import * as Dialog from '$lib/components/ui/dialog';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    open = $bindable(false),
    changes,
    message,
    onreload,
  }: {
    open?: boolean;
    changes: string;
    message?: string;
    onreload: () => void;
  } = $props();
  let status = $state<'idle' | 'copied' | 'failed'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(changes);
      status = 'copied';
    } catch {
      status = 'failed';
    }
  }
  $effect(() => {
    if (!open) status = 'idle';
  });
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

<Dialog.Root bind:open>
  <Dialog.Content
    bind:ref={dialogEl}
    fullscreen
    onOpenAutoFocus={rememberFocus}
    onCloseAutoFocus={restoreFocus}
  >
    <Dialog.Header>
      <Dialog.Title>{t.conflictTitle}</Dialog.Title><Dialog.Description>
        {message ?? t.conflictDescription}
      </Dialog.Description>
    </Dialog.Header>
    {#if status === 'failed'}<label class="grid gap-sm">
        <span class="flex items-start gap-sm text-error">
          <CircleAlert aria-hidden="true" />{t.copyFallback}
        </span><textarea
          readonly
          class="w-full rounded-md border border-rule p-sm"
          value={changes}></textarea>
      </label>{/if}
    <p aria-live="polite" class="text-body-sm">
      {status === 'copied' ? t.copied : ''}
    </p>
    <Dialog.Footer>
      <Button variant="outline" onclick={copy}>{t.copy}</Button><Button
        onclick={() => {
          open = false;
          onreload();
        }}
      >
        {t.reload}
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
