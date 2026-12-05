<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
  import { buttonVariants } from '$lib/components/ui/button/index.js';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: PaginationPrimitive.PrevButtonProps = $props();
</script>

<PaginationPrimitive.PrevButton
  bind:ref
  aria-label={commonText.previousPage}
  class={cn(
    buttonVariants({ variant: 'ghost', size: 'default' }),
    'pl-sm!',
    className,
  )}
  {...restProps}
>
  <ChevronLeftIcon data-icon="inline-start" class="cn-rtl-flip" />
  <span class="hidden sm:block">{commonText.previous}</span>
</PaginationPrimitive.PrevButton>
