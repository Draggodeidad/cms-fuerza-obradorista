<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Calendar as CalendarPrimitive } from 'bits-ui';
  import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
  import {
    buttonVariants,
    type ButtonVariant,
  } from '$lib/components/ui/button/index.js';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    children,
    variant = 'ghost',
    ...restProps
  }: CalendarPrimitive.PrevButtonProps & {
    variant?: ButtonVariant;
  } = $props();
</script>

{#snippet Fallback()}
  <ChevronLeftIcon class={cn('cn-rtl-flip size-md', className)} />
{/snippet}

<CalendarPrimitive.PrevButton bind:ref {...restProps}>
  {#snippet child({ props })}
    <button
      {...props}
      aria-label={commonText.previousMonth}
      class={cn(
        buttonVariants({ variant }),
        'size-(--cell-size) bg-transparent p-0 select-none disabled:opacity-50',
        'rtl:rotate-180',
        className,
      )}
    >
      {#if children}
        {@render children?.()}
      {:else}
        {@render Fallback()}
      {/if}
    </button>
  {/snippet}
</CalendarPrimitive.PrevButton>
