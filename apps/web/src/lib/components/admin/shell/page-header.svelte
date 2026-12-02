<script lang="ts">
  import type { Snippet } from 'svelte';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  let {
    title,
    description = '',
    actions,
  }: { title: string; description?: string; actions?: Snippet } = $props();
  let keyboardOpen = $state(false);
  $effect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      keyboardOpen = window.innerHeight - viewport.height > 150;
    };
    viewport.addEventListener('resize', update);
    return () => viewport.removeEventListener('resize', update);
  });
</script>

<PageHeader {title} {description}>
  {#snippet actions()}
    {#if actions}<div class="hidden md:block">{@render actions()}</div>{/if}
  {/snippet}
</PageHeader>
{#if actions}
  <div class="h-4xl md:hidden"></div>
  <div
    class:hidden={keyboardOpen}
    class="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-surface p-md md:hidden"
  >
    {@render actions()}
  </div>
{/if}
