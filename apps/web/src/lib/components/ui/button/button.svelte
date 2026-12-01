<script lang="ts" module>
  import { type VariantProps, tv } from 'tailwind-variants/lite';
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type {
    HTMLAnchorAttributes,
    HTMLButtonAttributes,
  } from 'svelte/elements';

  export const buttonVariants = tv({
    base: 'inline-flex min-h-touch-target min-w-touch-target items-center justify-center gap-sm rounded-md border px-control-padding py-control-padding press-feedback text-label-md disabled:cursor-not-allowed disabled:opacity-50',
    variants: {
      variant: {
        default:
          'border-primary bg-primary text-on-primary hover:bg-primary-deep focus-on-dark',
        outline: 'border-subtle bg-surface text-ink hover:bg-surface-sunken',
        secondary: 'border-subtle bg-surface text-ink hover:bg-surface-sunken',
        ghost:
          'border-transparent bg-transparent text-ink hover:bg-surface-sunken',
        destructive:
          'border-error bg-error text-on-primary hover:bg-primary-deep focus-on-dark',
        link: 'border-transparent text-primary underline',
      },
      size: {
        default: 'min-h-touch-target',
        xs: 'min-h-touch-target',
        sm: 'min-h-touch-target',
        lg: 'min-h-touch-target',
        icon: 'size-touch-target shrink-0 p-0',
        'icon-xs': 'size-touch-target shrink-0 p-0',
        'icon-sm': 'size-touch-target shrink-0 p-0',
        'icon-lg': 'size-touch-target shrink-0 p-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  });

  export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
  export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

  export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
    WithElementRef<HTMLAnchorAttributes> & {
      variant?: ButtonVariant;
      size?: ButtonSize;
    };
</script>

<script lang="ts">
  let {
    class: className,
    variant = 'default',
    size = 'default',
    ref = $bindable(null),
    href = undefined,
    type = 'button',
    disabled,
    children,
    ...restProps
  }: ButtonProps = $props();
</script>

{#if href}
  <a
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    href={disabled ? undefined : href}
    aria-disabled={disabled}
    role={disabled ? 'link' : undefined}
    tabindex={disabled ? -1 : undefined}
    {...restProps}
  >
    {@render children?.()}
  </a>
{:else}
  <button
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    {type}
    {disabled}
    {...restProps}
  >
    {@render children?.()}
  </button>
{/if}
