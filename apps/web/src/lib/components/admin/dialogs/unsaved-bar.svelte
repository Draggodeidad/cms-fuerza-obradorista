<script lang="ts">
  import { dialogsText as t } from '@fo/shared/ui-text/dialogs';
  import type { Snippet } from 'svelte';
  let { dirty, action }: { dirty: boolean; action?: Snippet } = $props();
</script>

{#if dirty}<div
    class="flex flex-wrap items-center justify-between gap-sm rounded-md border border-warning bg-warning-soft p-md text-body-sm text-ink"
  >
    <span role="status">{t.unsaved}</span>
    {#if action}{@render action()}{/if}
  </div>{/if}
