<script lang="ts" module>
  import { type VariantProps, tv } from 'tailwind-variants/lite';

  export const toggleVariants = tv({
    base: "hover:text-foreground aria-pressed:bg-primary-soft aria-pressed:border-primary-deep aria-pressed:text-primary-deep border border-subtle aria-invalid:border-error aria-readonly:bg-surface-sunken data-[state=on]:bg-primary-soft data-[state=on]:border-primary-deep data-[state=on]:text-primary-deep gap-xs rounded-md text-body-sm font-medium transition-colors [&_svg:not([class*='size-'])]:size-md group/toggle inline-flex items-center justify-center whitespace-nowrap hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border-input hover:bg-surface-sunken border bg-transparent',
      },
      size: {
        default:
          'min-h-touch-target min-w-touch-target px-md has-data-[icon=inline-end]:pr-sm has-data-[icon=inline-start]:pl-sm',
        sm: "min-h-touch-target min-w-touch-target px-md has-data-[icon=inline-end]:pr-sm has-data-[icon=inline-start]:pl-sm [&_svg:not([class*='size-'])]:size-md",
        lg: 'h-2xl min-w-touch-target px-md has-data-[icon=inline-end]:pr-sm has-data-[icon=inline-start]:pl-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  });

  export type ToggleVariant = VariantProps<typeof toggleVariants>['variant'];
  export type ToggleSize = VariantProps<typeof toggleVariants>['size'];
  export type ToggleVariants = VariantProps<typeof toggleVariants>;
</script>

<script lang="ts">
  import { Toggle as TogglePrimitive } from 'bits-ui';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    pressed = $bindable(false),
    class: className,
    size = 'default',
    variant = 'default',
    ...restProps
  }: TogglePrimitive.RootProps & {
    variant?: ToggleVariant;
    size?: ToggleSize;
  } = $props();
</script>

<TogglePrimitive.Root
  bind:ref
  bind:pressed
  data-slot="toggle"
  class={cn(toggleVariants({ variant, size }), className)}
  {...restProps}
/>
