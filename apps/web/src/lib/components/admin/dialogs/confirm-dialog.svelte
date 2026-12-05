<script lang="ts">
  /** P-08/P-09/P-11: fullscreen en móvil. */
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import * as Alert from '$lib/components/ui/alert-dialog';
  let {
    open = $bindable(false),
    title,
    description,
    fullscreen = false,
    confirmLabel,
    onconfirm,
  }: {
    open?: boolean;
    title: string;
    description: string;
    fullscreen?: boolean;
    confirmLabel: string;
    onconfirm: () => void;
  } = $props();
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

<Alert.Root bind:open>
  <Alert.Content
    {fullscreen}
    onOpenAutoFocus={rememberFocus}
    onCloseAutoFocus={restoreFocus}
  >
    <Alert.Header>
      <Alert.Title>{title}</Alert.Title><Alert.Description>
        {description}
      </Alert.Description>
    </Alert.Header>
    <Alert.Footer>
      <Alert.Cancel>{t.cancel}</Alert.Cancel><Alert.Action onclick={onconfirm}>
        {confirmLabel}
      </Alert.Action>
    </Alert.Footer>
  </Alert.Content>
</Alert.Root>
