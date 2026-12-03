<script lang="ts">
  /** Diálogo de creación: open, title y error son editables; busy bloquea el envío y oncreate lo procesa. */
  import * as Dialog from '$lib/components/ui/dialog';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import { albumsListText as t } from '@fo/shared/ui-text/albums-list';
  let {
    open = $bindable(false),
    title = $bindable(''),
    error = null,
    busy = false,
    oncreate,
  }: {
    open: boolean;
    title: string;
    error: { message: string; requestId?: string } | null;
    busy: boolean;
    oncreate: () => void;
  } = $props();
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{t.newAlbum}</Dialog.Title><Dialog.Description>
        {t.create}
      </Dialog.Description>
    </Dialog.Header>
    <form
      class="grid gap-md"
      onsubmit={(event) => {
        event.preventDefault();
        oncreate();
      }}
    >
      <label class="grid gap-xs text-label-sm">
        {t.albumTitle}<Input bind:value={title} maxlength={300} />
      </label>{#if error}<p role="alert" class="text-error">
          {error.message}{#if error.requestId}
            ({t.requestId}: {error.requestId}){/if}
        </p>{/if}<Dialog.Footer>
        <Button type="submit" disabled={busy}>
          {busy ? t.creating : t.create}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
