<script lang="ts">
  import { Popover as PopoverPrimitive } from 'bits-ui';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';
  import PopoverPortal from './popover-portal.svelte';
  import type { ComponentProps } from 'svelte';

  let {
    ref = $bindable(null),
    class: className,
    sideOffset = 4,
    align = 'start',
    collisionPadding = 16,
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
    {collisionPadding}
    class={cn(
      'motion-pop',
      'bg-popover text-popover-foreground flex flex-col gap-md rounded-md p-md text-body-sm shadow-float ring-1 ring-rule z-50 w-sidebar origin-(--bits-popover-content-transform-origin)',
      className,
    )}
    {...restProps}
  />
</PopoverPortal>
