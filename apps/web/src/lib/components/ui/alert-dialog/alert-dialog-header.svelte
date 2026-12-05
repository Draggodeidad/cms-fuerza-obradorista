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
  data-slot="alert-dialog-header"
  class={cn(
    'grid place-items-start gap-sm text-left has-data-[slot=alert-dialog-media]:gap-x-4',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
