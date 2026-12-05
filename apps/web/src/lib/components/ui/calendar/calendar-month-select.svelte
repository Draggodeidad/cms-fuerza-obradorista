<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Calendar as CalendarPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    value,
    onchange,
    ...restProps
  }: WithoutChildrenOrChild<CalendarPrimitive.MonthSelectProps> = $props();
</script>

<span
  class={cn(
    'relative flex rounded-md border border-input shadow-float has-focus:border-ring has-focus:ring-ring/50',
    className,
  )}
>
  <CalendarPrimitive.MonthSelect
    bind:ref
    class="absolute inset-0 bg-background opacity-0"
    {...restProps}
  >
    {#snippet child({ props, monthItems, selectedMonthItem })}
      <select {...props} aria-label={commonText.selectMonth} {value} {onchange}>
        {#each monthItems as monthItem (monthItem.value)}
          <option
            value={monthItem.value}
            selected={value !== undefined
              ? monthItem.value === value
              : monthItem.value === selectedMonthItem?.value}
          >
            {monthItem.label}
          </option>
        {/each}
      </select>
      <span
        class="flex h-(--cell-size) items-center gap-xs rounded-md ps-2 pe-1 text-body-sm font-medium select-none [&>svg]:size-md [&>svg]:text-muted"
        aria-hidden="true"
      >
        {monthItems.find((item) => item.value === value)?.label ||
          selectedMonthItem?.label}
        <ChevronDownIcon class={cn('size-md', className)} />
      </span>
    {/snippet}
  </CalendarPrimitive.MonthSelect>
</span>
