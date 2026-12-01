<script lang="ts" module>
  import { type VariantProps, tv } from 'tailwind-variants/lite';

  export const alertVariants = tv({
    base: "grid gap-xs rounded-lg border px-md py-sm text-left text-body-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-3xl *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-md group/alert relative w-full",
    variants: {
      variant: {
        info: 'bg-surface-sunken text-ink',
        success: 'bg-success-soft text-success',
        warning: 'bg-warning-soft text-warning',
        error: 'bg-error-soft text-error',
        default: 'bg-card text-card-foreground',
        destructive:
          'text-destructive bg-card *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  });

  export type AlertVariant = VariantProps<typeof alertVariants>['variant'];
</script>

<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    variant = 'default',
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
    variant?: AlertVariant;
  } = $props();
</script>

<div
  bind:this={ref}
  data-slot="alert"
  role="alert"
  class={cn(alertVariants({ variant }), 'alert-layout', className)}
  {...restProps}
>
  {@render children?.()}
</div>

<style>
  .alert-layout:has(> :global(svg)) {
    grid-template-columns: auto 1fr;
    column-gap: var(--spacing-sm);
  }
  .alert-layout:has(> :global(svg)) > :global([data-slot='alert-title']),
  .alert-layout:has(> :global(svg)) > :global([data-slot='alert-description']) {
    grid-column: 2;
  }
</style>
