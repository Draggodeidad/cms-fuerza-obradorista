<script lang="ts">
  import { Avatar as AvatarPrimitive } from 'bits-ui';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: AvatarPrimitive.FallbackProps = $props();
</script>

<AvatarPrimitive.Fallback
  bind:ref
  data-slot="avatar-fallback"
  class={cn(
    'bg-surface-sunken text-muted rounded-full flex size-full items-center justify-center text-body-sm group-data-[size=sm]/avatar:text-label-sm',
    className,
  )}
  {...restProps}
/>
