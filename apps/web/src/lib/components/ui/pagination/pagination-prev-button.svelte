<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
  import { cn } from '$lib/utils.js';
  import { buttonVariants } from '../button/index.js';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: PaginationPrimitive.PrevButtonProps = $props();
</script>

{#snippet Fallback()}
  <ChevronLeftIcon class={cn('cn-rtl-flip size-md', className)} />
  <span>{commonText.previous}</span>
{/snippet}

<PaginationPrimitive.PrevButton
  bind:ref
  aria-label={commonText.previousPage}
  class={cn(buttonVariants({ variant: 'ghost' }), 'pl-sm!', className)}
  {...restProps}
>
  {#if children}
    {@render children?.()}
  {:else}
    {@render Fallback()}
  {/if}
</PaginationPrimitive.PrevButton>
