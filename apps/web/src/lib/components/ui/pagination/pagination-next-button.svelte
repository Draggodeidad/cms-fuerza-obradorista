<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
  import { cn } from '$lib/utils.js';
  import { buttonVariants } from '../button/index.js';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: PaginationPrimitive.NextButtonProps = $props();
</script>

{#snippet Fallback()}
  <span>{commonText.next}</span>
  <ChevronRightIcon class={cn('cn-rtl-flip size-md', className)} />
{/snippet}

<PaginationPrimitive.NextButton
  bind:ref
  aria-label={commonText.nextPage}
  class={cn(buttonVariants({ variant: 'ghost' }), 'pr-sm!', className)}
  {...restProps}
>
  {#if children}
    {@render children?.()}
  {:else}
    {@render Fallback()}
  {/if}
</PaginationPrimitive.NextButton>
