<script lang="ts">
  /** P-08/P-09/P-11: fullscreen en móvil. */
  import { commonText } from '@fo/shared/ui-text/common';
  import { Dialog as DialogPrimitive } from 'bits-ui';
  import XIcon from '@lucide/svelte/icons/x';
  import { Button } from '$lib/components/ui/button/index.js';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';
  import DialogOverlay from './dialog-overlay.svelte';
  import DialogPortal from './dialog-portal.svelte';
  import type { Snippet } from 'svelte';
  import type { ComponentProps } from 'svelte';

  let {
    ref = $bindable(null),
    class: className,
    portalProps,
    children,
    showCloseButton = true,
    fullscreen = false,
    ...restProps
  }: WithoutChildrenOrChild<DialogPrimitive.ContentProps> & {
    portalProps?: WithoutChildrenOrChild<ComponentProps<typeof DialogPortal>>;
    children: Snippet;
    showCloseButton?: boolean;
    fullscreen?: boolean;
  } = $props();
</script>

<DialogPortal {...portalProps}>
  <DialogOverlay />
  <DialogPrimitive.Content
    bind:ref
    data-slot="dialog-content"
    data-fullscreen={fullscreen ? 'true' : undefined}
    class={cn(
      'motion-pop bg-popover text-popover-foreground grid rounded-lg text-body-sm shadow-float fixed top-1/2 left-1/2 z-50 dialog-frame -translate-x-1/2 -translate-y-1/2',
      fullscreen &&
        'max-md:inset-0 max-md:h-dvh max-md:max-h-none max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none',
      className,
    )}
    {...restProps}
  >
    <div
      class={cn(
        'grid min-h-0 gap-lg overflow-y-auto p-lg',
        fullscreen && 'max-md:flex max-md:flex-col',
      )}
    >
      {@render children?.()}
    </div>
    {#if showCloseButton}
      <DialogPrimitive.Close data-slot="dialog-close">
        {#snippet child({ props })}
          <Button
            variant="ghost"
            class="absolute top-2 right-2 z-10"
            size="icon-sm"
            {...props}
          >
            <XIcon />
            <span class="sr-only">{commonText.close}</span>
          </Button>
        {/snippet}
      </DialogPrimitive.Close>
    {/if}
  </DialogPrimitive.Content>
</DialogPortal>

<style>
  @media (width < 48rem) {
    :global([data-slot='dialog-content'][data-fullscreen='true']) > div {
      padding-top: max(var(--spacing-lg), env(safe-area-inset-top));
      padding-right: max(var(--spacing-lg), env(safe-area-inset-right));
      padding-bottom: max(var(--spacing-lg), env(safe-area-inset-bottom));
      padding-left: max(var(--spacing-lg), env(safe-area-inset-left));
    }
    :global(
      [data-slot='dialog-content'][data-fullscreen='true']
        [data-slot='dialog-close']
    ) {
      top: max(var(--spacing-sm), env(safe-area-inset-top));
      right: max(var(--spacing-sm), env(safe-area-inset-right));
    }
    :global([data-fullscreen='true'] [data-slot='dialog-footer']) {
      margin-top: auto;
      position: sticky;
      bottom: 0;
      background: var(--color-popover);
    }
    :global([data-fullscreen='true'] form) {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    :global([data-fullscreen='true'] form > button[type='submit']) {
      margin-top: auto;
      position: sticky;
      bottom: 0;
    }
  }
</style>
