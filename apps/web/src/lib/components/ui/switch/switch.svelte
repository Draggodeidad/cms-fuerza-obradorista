<script lang="ts">
  import { Switch as SwitchPrimitive } from 'bits-ui';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    checked = $bindable(false),
    size = 'default',
    ...restProps
  }: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
    size?: 'sm' | 'default';
  } = $props();
</script>

<SwitchPrimitive.Root
  bind:ref
  bind:checked
  data-slot="switch"
  data-size={size}
  class={cn(
    'relative inline-flex min-h-touch-target w-touch-target items-center rounded-full border border-subtle aria-invalid:border-error aria-readonly:bg-surface-sunken aria-readonly:data-checked:bg-surface-sunken bg-surface-sunken data-checked:bg-primary disabled:opacity-50',
    className,
  )}
  {...restProps}
>
  <SwitchPrimitive.Thumb
    data-slot="switch-thumb"
    class={cn(
      'pointer-events-none block size-md rounded-full bg-surface transition-transform data-checked:translate-x-lg',
    )}
  />
</SwitchPrimitive.Root>
