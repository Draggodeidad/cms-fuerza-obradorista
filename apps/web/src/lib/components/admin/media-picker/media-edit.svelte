<script lang="ts">
  /** T12/T20/T23/T24/T26: pass item and userId; bind open to show it.
   * onupdated receives the saved item and staleContent; onreload refreshes it. */
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { mediaText as t } from '@fo/shared/ui-text/media';
  import { createApi, call } from '$lib/api-client';
  import * as Dialog from '$lib/components/ui/dialog';
  import { Button } from '$lib/components/ui/button';
  import ConflictDialog from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import SessionExpiredDialog from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    open = $bindable(false),
    item,
    userId,
    onupdated,
    onreload,
  }: {
    open?: boolean;
    item: MediaItem;
    userId: string;
    onupdated: (item: MediaItem, stale: StaleContent[]) => void;
    onreload: (id: string) => void;
  } = $props();
  let alt = $state('');
  let credit = $state('');
  let busy = $state(false);
  let error = $state('');
  let conflict = $state(false);
  let conflictMessage = $state('');
  let session = $state(false);
  $effect(() => {
    if (open) {
      alt = item.altText;
      credit = item.credit ?? '';
      error = '';
    }
  });
  async function save() {
    if (busy) return;
    if (alt === item.altText && (credit || null) === item.credit) {
      error = t.unchanged;
      return;
    }
    busy = true;
    error = '';
    const response = await call(
      createApi(fetch).api.admin.media[':id'].$patch({
        param: { id: item.id },
        query: {},
        json: { altText: alt, credit: credit || null },
      }),
    );
    busy = false;
    if (!response.ok) {
      if (response.error.kind === 'session-expired') session = true;
      else if (
        response.error.kind === 'api' &&
        response.error.code === 'EDIT_CONFLICT'
      ) {
        conflictMessage = response.error.message;
        conflict = true;
      } else
        error =
          response.error.kind === 'api' ? response.error.message : t.editFailed;
      return;
    }
    const { staleContent, ...updated } = response.data;
    onupdated(updated, staleContent);
    open = false;
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content fullscreen>
    <Dialog.Header>
      <Dialog.Title>{t.edit}</Dialog.Title><Dialog.Description>
        {t.altHelp}
      </Dialog.Description>
    </Dialog.Header>
    <form
      class="flex min-h-0 min-w-0 flex-col gap-md"
      onsubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div
        class="grid min-h-0 gap-md max-md:-m-xs max-md:overflow-y-auto max-md:p-xs"
      >
        <label class="grid gap-sm">
          <span>{t.alt}</span><textarea
            class="min-h-touch-target w-full rounded-md border border-rule p-sm"
            maxlength="1000"
            bind:value={alt}></textarea><span class="text-body-sm text-muted">
            {alt.length}/1000
          </span>
        </label>
        <label class="grid gap-sm">
          <span>{t.credit}</span><input
            class="min-h-touch-target w-full rounded-md border border-rule p-sm"
            maxlength="500"
            bind:value={credit}
          /><span class="text-body-sm text-muted">{credit.length}/500</span>
        </label>
        {#if error}<p role="alert" class="flex gap-sm text-error">
            <CircleAlert aria-hidden="true" />{error}
          </p>{/if}
      </div>
      <Dialog.Footer class="shrink-0">
        <Button variant="outline" onclick={() => (open = false)}>
          {t.cancel}
        </Button><Button type="submit" disabled={busy}>
          {busy ? t.saving : t.save}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
<ConflictDialog
  bind:open={conflict}
  changes={`${t.alt}: ${alt}\n${t.credit}: ${credit}`}
  message={conflictMessage}
  onreload={() => {
    open = false;
    onreload(item.id);
  }}
/>
<SessionExpiredDialog
  bind:open={session}
  {userId}
  resourceKey={`media-${item.id}`}
  value={{ altText: alt, credit }}
/>
