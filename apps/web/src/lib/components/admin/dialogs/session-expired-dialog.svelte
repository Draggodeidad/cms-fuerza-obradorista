<script lang="ts">
  /** Al recibir session-expired con cambios, abrir con userId, resourceKey y solo
   * campos de contenido elegidos uno a uno; nunca pasar el formulario entero ni datos sensibles.
   * Tras iniciar sesión con la misma cuenta, el formulario puede reintentar el guardado. */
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

<svelte:window onfocus={checkSession} />
<Dialog.Root bind:open>
  <Dialog.Content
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
