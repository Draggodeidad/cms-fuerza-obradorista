<script lang="ts">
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
  let trigger: HTMLElement | null = null;
  function rememberFocus() {
    trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }
  function restoreFocus(event: Event) {
    if (trigger?.isConnected) {
      event.preventDefault();
      trigger.focus();
    }
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content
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
