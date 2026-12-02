<script lang="ts">
  // T19/T20/T22/T23: status y kind controlados; transition recibe la acción y devuelve error o null; onreload recarga tras conflicto.
  import type { PostTransition } from '@fo/shared/schemas/posts';
  import { editorialText as t } from '@fo/shared/ui-text/editorial';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import ConflictDialog from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    status,
    kind,
    transition,
    onreload,
    changes = '',
    name,
  }: {
    status: 'draft' | 'published' | 'archived';
    kind: 'post' | 'album';
    transition: (
      action: PostTransition,
    ) => Promise<{ code: string; message: string } | null>;
    onreload: () => void;
    changes?: string;
    name: string;
  } = $props();
  let archiveConfirm = $state(false);
  let busy = $state(false),
    confirm = $state(false),
    conflict = $state(false),
    message = $state('');
  let pending = $state<'unpublish' | 'archive'>('archive');
  let actions = $derived<PostTransition[]>(
    status === 'draft'
      ? ['publish', 'archive']
      : status === 'published'
        ? ['unpublish', 'archive']
        : ['restore'],
  );
  async function run(action: PostTransition) {
    if (busy) return;
    busy = true;
    message = '';
    try {
      const error = await transition(action);
      if (error) {
        message = error.message;
        conflict = error.code === 'EDIT_CONFLICT';
      }
    } finally {
      busy = false;
    }
  }
  function choose(action: PostTransition) {
    if (action === 'unpublish' || action === 'archive') {
      pending = action;
      if (action === 'archive') archiveConfirm = true;
      else confirm = true;
    } else void run(action);
  }
</script>

<div class="grid gap-sm" aria-busy={busy}>
  <div class="flex flex-wrap items-center gap-sm">
    <StatusBadge
      {status}
      gender={kind === 'post' ? 'feminine' : 'masculine'}
    />{#each actions as action (action)}<Button
        variant={action === 'publish' ? 'default' : 'outline'}
        disabled={busy}
        onclick={() => choose(action)}
      >
        {t.actions[action]}
      </Button>{/each}
  </div>
  <p
    class="flex min-h-touch-target items-center gap-sm text-error"
    aria-live="polite"
  >
    {#if message && !conflict}<CircleAlert aria-hidden="true" />{message}{/if}
  </p>
</div>
<ConfirmDialog
  bind:open={confirm}
  title={t.actions[pending]}
  description={t.confirm[pending]}
  confirmLabel={t.actions[pending]}
  onconfirm={() => void run(pending)}
/>
<ConflictDialog bind:open={conflict} {changes} {message} {onreload} />

<DestructiveDialog
  bind:open={archiveConfirm}
  title={t.actions.archive}
  description={t.confirm.archive}
  {name}
  confirmLabel={t.actions.archive}
  onconfirm={() => void run('archive')}
/>
