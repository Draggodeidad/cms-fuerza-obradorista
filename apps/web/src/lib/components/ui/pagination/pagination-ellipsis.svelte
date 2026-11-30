<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
  import { cn, type WithElementRef, type WithoutChildren } from '$lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: WithoutChildren<
    WithElementRef<HTMLAttributes<HTMLSpanElement>>
  > = $props();
</script>

<span
  bind:this={ref}
  aria-hidden="true"
  data-slot="pagination-ellipsis"
  class={cn(
    "size-xl items-center justify-center [&_svg:not([class*='size-'])]:size-md flex items-center justify-center",
    className,
  )}
  {...restProps}
>
  <MoreHorizontalIcon />
  <span class="sr-only">{commonText.morePages}</span>
</span>
