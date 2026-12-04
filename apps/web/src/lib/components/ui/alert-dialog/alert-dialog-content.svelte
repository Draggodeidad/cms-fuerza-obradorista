<script lang="ts">
  /** P-08/P-09/P-11: fullscreen en móvil. */
  import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
  import {
    cn,
    type WithoutChild,
    type WithoutChildrenOrChild,
  } from '$lib/utils.js';
  import AlertDialogOverlay from './alert-dialog-overlay.svelte';
  import AlertDialogPortal from './alert-dialog-portal.svelte';
  import type { ComponentProps } from 'svelte';

  let {
    ref = $bindable(null),
    class: className,
    size = 'default',
    fullscreen = false,
    portalProps,
    ...restProps
  }: WithoutChild<AlertDialogPrimitive.ContentProps> & {
    size?: 'default' | 'sm';
    fullscreen?: boolean;
    portalProps?: WithoutChildrenOrChild<
      ComponentProps<typeof AlertDialogPortal>
    >;
  } = $props();
</script>

<AlertDialogPortal {...portalProps}>
  <AlertDialogOverlay />
  <AlertDialogPrimitive.Content
    bind:ref
    data-slot="alert-dialog-content"
    data-size={size}
    data-fullscreen={fullscreen ? 'true' : undefined}
    class={cn(
      ' motion-pop bg-popover text-popover-foreground gap-lg rounded-lg p-lg shadow-float group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid dialog-frame -translate-x-1/2 -translate-y-1/2',
      fullscreen &&
        'max-md:inset-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:flex max-md:flex-col max-md:overflow-y-auto',
      className,
    )}
    {...restProps}
  />
</AlertDialogPortal>

<style>
  @media (width < 48rem) {
    :global([data-slot='alert-dialog-content'][data-fullscreen='true']) {
      padding-top: max(var(--spacing-lg), env(safe-area-inset-top));
      padding-right: max(var(--spacing-lg), env(safe-area-inset-right));
      padding-bottom: max(var(--spacing-lg), env(safe-area-inset-bottom));
      padding-left: max(var(--spacing-lg), env(safe-area-inset-left));
    }
    :global([data-fullscreen='true'] [data-slot='alert-dialog-footer']) {
      margin-top: auto;
      position: sticky;
      bottom: 0;
      background: var(--color-popover);
    }
  }
</style>
