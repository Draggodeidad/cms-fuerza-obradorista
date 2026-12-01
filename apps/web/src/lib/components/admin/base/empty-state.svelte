<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    actions,
    level = 2,
  }: {
    title: string;
    description: string;
    actions?: Snippet;
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  } = $props();
</script>

<div class="rounded-md border border-rule p-lg">
  <svelte:element this={`h${level}`} class="text-label-md">
    {title}
  </svelte:element>
  <p class="mt-xs text-body-sm text-muted">{description}</p>
  {#if actions}<div class="mt-md">{@render actions()}</div>{/if}
</div>
