<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    variant = 'legend',
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLLegendElement>> & {
    variant?: 'legend' | 'label';
  } = $props();
</script>

<legend
  bind:this={ref}
  data-slot="field-legend"
  data-variant={variant}
  class={cn(
    'mb-sm data-[variant=label]:text-body-sm data-[variant=legend]:text-body-md data-[variant=label]:font-medium data-[variant=legend]:font-medium',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</legend>
