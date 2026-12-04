<script lang="ts">
  /** P-08/P-09/P-11: fullscreen en móvil. */
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import * as Alert from '$lib/components/ui/alert-dialog';
  import { Input } from '$lib/components/ui/input';
  import * as Field from '$lib/components/ui/field';
  let {
    open = $bindable(false),
    title,
    description,
    name,
    fullscreen = false,
    confirmLabel,
    onconfirm,
  }: {
    open?: boolean;
    title: string;
    description: string;
    name: string;
    fullscreen?: boolean;
    confirmLabel: string;
    onconfirm: () => void;
  } = $props();
  let confirmation = $state('');
  let enabled = $derived(confirmation === name && name.length > 0);
  $effect(() => {
    if (!open) confirmation = '';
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
    <Field.Field>
      <Field.Label for="destructive-name">
        {t.confirmNameLabel}: {name}
      </Field.Label><Input
        id="destructive-name"
        bind:value={confirmation}
        aria-describedby="destructive-help"
      />
      <p id="destructive-help" class="text-body-sm text-muted">
        {t.confirmNameHelp}
      </p>
    </Field.Field>
    <span class="sr-only" aria-live="polite">
      {enabled ? t.enabled : t.disabled}
    </span>
    <Alert.Footer>
      <Alert.Cancel>{t.cancel}</Alert.Cancel><Alert.Action
        variant="destructive"
        disabled={!enabled}
        onclick={onconfirm}
      >
        {confirmLabel}
      </Alert.Action>
    </Alert.Footer>
  </Alert.Content>
</Alert.Root>
