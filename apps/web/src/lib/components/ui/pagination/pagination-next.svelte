<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
  import { buttonVariants } from '$lib/components/ui/button/index.js';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: PaginationPrimitive.NextButtonProps = $props();
</script>

<PaginationPrimitive.NextButton
  bind:ref
  aria-label={commonText.nextPage}
  class={cn(
    buttonVariants({ variant: 'ghost', size: 'default' }),
    'pr-sm!',
    className,
  )}
  {...restProps}
>
  <span class="hidden sm:block">{commonText.next}</span>
  <ChevronRightIcon data-icon="inline-end" class="cn-rtl-flip" />
</PaginationPrimitive.NextButton>
