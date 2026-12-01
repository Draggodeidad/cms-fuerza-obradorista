<script lang="ts">
  import { Skeleton } from '$lib/components/ui/skeleton';
  let {
    label,
    variant = 'list',
  }: { label: string; variant?: 'list' | 'table' | 'form' } = $props();
</script>

<div role="status" aria-label={label} class="grid gap-sm">
  {#each [0, 1, 2] as row (row)}
    <div class="flex gap-sm">
      <Skeleton class="h-lg w-full" />{#if variant === 'table'}<Skeleton
          class="h-lg w-1/4"
        />{/if}
    </div>
    {#if variant === 'form'}<Skeleton class="h-touch-target w-full" />{/if}
  {/each}
</div>
