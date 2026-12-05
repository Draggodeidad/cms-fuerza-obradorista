<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    actions,
    level = 1,
  }: {
    title: string;
    description?: string;
    actions?: Snippet;
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  } = $props();
</script>

<header
  class="flex flex-wrap items-start justify-between gap-md border-b border-rule pb-lg"
>
  <div>
    <svelte:element this={`h${level}`} class="text-ui-title">
      {title}
    </svelte:element>
    {#if description}<p class="mt-sm text-body-md text-muted">
        {description}
      </p>{/if}
  </div>
  {#if actions}<div>{@render actions()}</div>{/if}
</header>
