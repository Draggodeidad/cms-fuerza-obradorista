<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
  bind:this={ref}
  data-slot="avatar-group-count"
  class={cn(
    'bg-surface-sunken text-muted size-xl rounded-full text-body-sm group-has-data-[size=lg]/avatar-group:size-2xl group-has-data-[size=sm]/avatar-group:size-lg [&>svg]:size-md group-has-data-[size=lg]/avatar-group:[&>svg]:size-lg group-has-data-[size=sm]/avatar-group:[&>svg]:size-md relative flex shrink-0 items-center justify-center ring-2 ring-background',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
