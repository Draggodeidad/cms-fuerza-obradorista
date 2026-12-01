<script lang="ts">
  import { RadioGroup as RadioGroupPrimitive } from 'bits-ui';
  import CircleIcon from '@lucide/svelte/icons/circle';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: WithoutChildrenOrChild<RadioGroupPrimitive.ItemProps> = $props();
</script>

<RadioGroupPrimitive.Item
  bind:ref
  data-slot="radio-group-item"
  class={cn(
    'border-subtle data-checked:bg-primary data-checked:text-primary-foreground data-checked:border-primary aria-invalid:border-error aria-invalid:data-checked:border-error aria-readonly:bg-surface-sunken aria-readonly:data-checked:bg-surface-sunken aria-readonly:data-checked:border-subtle aria-readonly:data-checked:text-ink data-[readonly]:data-checked:border-subtle data-[readonly]:data-checked:bg-surface-sunken data-[readonly]:data-checked:text-ink flex size-md rounded-full group/radio-group-item peer relative aspect-square shrink-0 border touch-target disabled:cursor-not-allowed disabled:opacity-50',
    className,
  )}
  {...restProps}
>
  {#snippet children({ checked })}
    <div
      data-slot="radio-group-indicator"
      class="flex size-md items-center justify-center"
    >
      {#if checked}
        <CircleIcon
          class="bg-current absolute top-1/2 left-1/2 size-sm -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      {/if}
    </div>
  {/snippet}
</RadioGroupPrimitive.Item>
