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
  data-slot="breadcrumb-ellipsis"
  role="presentation"
  aria-hidden="true"
  class={cn(
    'size-lg [&>svg]:size-md flex items-center justify-center',
    className,
  )}
  {...restProps}
>
  <MoreHorizontalIcon />
  <span class="sr-only">{commonText.more}</span>
</span>
