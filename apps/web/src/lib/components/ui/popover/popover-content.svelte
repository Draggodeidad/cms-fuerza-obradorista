<script lang="ts">
  import { Popover as PopoverPrimitive } from 'bits-ui';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';
  import PopoverPortal from './popover-portal.svelte';
  import type { ComponentProps } from 'svelte';

  let {
    ref = $bindable(null),
    class: className,
    sideOffset = 4,
    align = 'center',
    portalProps,
    ...restProps
  }: PopoverPrimitive.ContentProps & {
    portalProps?: WithoutChildrenOrChild<ComponentProps<typeof PopoverPortal>>;
  } = $props();
</script>

<PopoverPortal {...portalProps}>
  <PopoverPrimitive.Content
    bind:ref
    data-slot="popover-content"
    {sideOffset}
    {align}
    class={cn(
      'bg-popover text-popover-foreground           ring-foreground/10 flex flex-col gap-md rounded-lg p-md text-body-sm shadow-float ring-1 duration-(--duration-state-change) z-50 w-sidebar origin-(--bits-popover-content-transform-origin)',
      className,
    )}
    {...restProps}
  />
</PopoverPortal>
