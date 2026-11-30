<script lang="ts">
  import { Select as SelectPrimitive } from 'bits-ui';
  import CheckIcon from '@lucide/svelte/icons/check';
  import { cn, type WithoutChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    value,
    label,
    children: childrenProp,
    ...restProps
  }: WithoutChild<SelectPrimitive.ItemProps> = $props();
</script>

<SelectPrimitive.Item
  bind:ref
  {value}
  {...label === undefined ? {} : { label }}
  data-slot="select-item"
  class={cn(
    'min-h-touch-target',
    "focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-sm rounded-md py-xs pr-xl pl-sm text-body-sm [&_svg:not([class*='size-'])]:size-md *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-sm relative flex w-full cursor-default items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
    className,
  )}
  {...restProps}
>
  {#snippet children({ selected, highlighted })}
    <span
      class="pointer-events-none absolute right-2 flex size-md items-center justify-center"
    >
      {#if selected}
        <CheckIcon class="pointer-events-none" />
      {/if}
    </span>
    <span class="flex flex-1 gap-sm shrink-0 whitespace-nowrap">
      {#if childrenProp}
        {@render childrenProp({ selected, highlighted })}
      {:else}
        {label || value}
      {/if}
    </span>
  {/snippet}
</SelectPrimitive.Item>
