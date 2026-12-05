<script lang="ts" module>
  import { type VariantProps, tv } from 'tailwind-variants/lite';

  export const badgeVariants = tv({
    base: 'h-lg gap-xs rounded-full border border-transparent px-sm py-xs text-label-sm font-medium transition-colors has-data-[icon=inline-end]:pr-sm has-data-[icon=inline-start]:pl-sm [&>svg]:size-md! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none',
    variants: {
      variant: {
        draft: 'bg-surface-sunken text-muted',
        published: 'bg-success-soft text-success',
        archived: 'bg-warning-soft text-warning',
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary:
          'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive/20 text-destructive',
        outline:
          'border-border text-foreground [a]:hover:bg-surface-sunken [a]:hover:text-muted',
        ghost: 'hover:bg-surface-sunken hover:text-muted',
        link: 'text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  });

  export type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
</script>

<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type { HTMLAnchorAttributes } from 'svelte/elements';
  import type { Snippet } from 'svelte';

  let {
    ref = $bindable(null),
    href,
    class: className,
    variant = 'default',
    children,
    ...restProps
  }: WithElementRef<HTMLAnchorAttributes> & {
    variant?: BadgeVariant;
    children: Snippet;
  } = $props();
</script>

<svelte:element
  this={href ? 'a' : 'span'}
  bind:this={ref}
  data-slot="badge"
  {href}
  class={cn(badgeVariants({ variant }), className)}
  {...restProps}
>
  {@render children()}
</svelte:element>
