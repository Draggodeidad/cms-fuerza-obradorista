<script lang="ts">
  import { Select as SelectPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import { cn, type WithoutChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    children,
    size = 'default',
    ...restProps
  }: WithoutChild<SelectPrimitive.TriggerProps> & {
    size?: 'sm' | 'default';
  } = $props();
</script>

<SelectPrimitive.Trigger
  bind:ref
  data-slot="select-trigger"
  data-size={size}
  class={cn(
    "gap-sm rounded-md border border-subtle bg-surface px-control-padding py-control-padding text-body-md text-ink aria-invalid:border-error aria-readonly:bg-surface-sunken data-placeholder:text-muted select-none min-h-touch-target *:data-[slot=select-value]:flex *:data-[slot=select-value]:gap-sm [&_svg:not([class*='size-'])]:size-md flex w-fit items-center justify-between whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
    className,
  )}
  {...restProps}
>
  {@render children?.()}
  <ChevronDownIcon class="text-muted size-md pointer-events-none" />
</SelectPrimitive.Trigger>
