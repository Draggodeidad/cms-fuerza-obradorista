<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    actions,
  }: { title: string; description?: string; actions?: Snippet } = $props();
</script>

<header
  class="flex flex-wrap items-start justify-between gap-md border-b border-rule pb-lg"
>
  <div>
    <h1 class="text-ui-title">{title}</h1>
    {#if description}<p class="mt-sm text-body-md text-muted">
        {description}
      </p>{/if}
  </div>
  {#if actions}<div>{@render actions()}</div>{/if}
</header>
