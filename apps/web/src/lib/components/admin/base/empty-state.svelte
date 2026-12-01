<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    actions,
  }: { title: string; description: string; actions?: Snippet } = $props();
</script>

<div class="rounded-md border border-rule p-lg">
  <p class="text-label-md">{title}</p>
  <p class="mt-xs text-body-sm text-muted">{description}</p>
  {#if actions}<div class="mt-md">{@render actions()}</div>{/if}
</div>
