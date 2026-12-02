<script lang="ts">
  /** Al recibir session-expired con cambios, abrir con userId, resourceKey y el contenido actual. Al cerrar tras login se puede reintentar el guardado. */
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import { resolve } from '$app/paths';
  import { readSession } from '$lib/session/read-session';
  import { saveDraft } from '$lib/drafts';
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
    value: unknown;
  } = $props();
  let draftError = $state(false);
  let sessionError = $state(false);
  let checking = false;
  $effect(() => {
    if (open) {
      draftError = saveDraft(userId, resourceKey, value) !== 'saved';
      sessionError = false;
    }
  });
  async function checkSession() {
    if (!open || checking) return;
    checking = true;
    try {
      const user = await readSession(fetch);
      if (user?.id === userId) open = false;
    } catch {
      sessionError = true;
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
    onOpenAutoFocus={rememberFocus}
    onCloseAutoFocus={restoreFocus}
  >
    <Dialog.Header>
      <Dialog.Title>{t.sessionTitle}</Dialog.Title><Dialog.Description>
        {t.sessionDescription}
      </Dialog.Description>
    </Dialog.Header>
    {#if draftError || sessionError}<p
        role="alert"
        class="flex items-start gap-sm text-error"
      >
        <CircleAlert aria-hidden="true" />{draftError
          ? t.draftError
          : t.sessionError}
      </p>{/if}
    <Dialog.Footer>
      <Button
        href={resolve('/admin/login')}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.login}
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
