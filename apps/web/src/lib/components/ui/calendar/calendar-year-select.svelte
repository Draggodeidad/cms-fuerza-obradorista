<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import { Calendar as CalendarPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    value,
    ...restProps
  }: WithoutChildrenOrChild<CalendarPrimitive.YearSelectProps> = $props();
</script>

<span
  class={cn(
    'relative flex rounded-md border border-input shadow-float has-focus:border-ring has-focus:ring-ring/50',
    className,
  )}
>
  <CalendarPrimitive.YearSelect
    bind:ref
    class="absolute inset-0 opacity-0"
    {...restProps}
  >
    {#snippet child({ props, yearItems, selectedYearItem })}
      <select {...props} aria-label={commonText.selectYear} {value}>
        {#each yearItems as yearItem (yearItem.value)}
          <option
            value={yearItem.value}
            selected={value !== undefined
              ? yearItem.value === value
              : yearItem.value === selectedYearItem?.value}
          >
            {yearItem.label}
          </option>
        {/each}
      </select>
      <span
        class="flex h-(--cell-size) items-center gap-xs rounded-md ps-2 pe-1 text-body-sm font-medium select-none [&>svg]:size-md [&>svg]:text-muted"
        aria-hidden="true"
      >
        {yearItems.find((item) => item.value === value)?.label ||
          selectedYearItem?.label ||
          value}
        <ChevronDownIcon class={cn('size-md', className)} />
      </span>
    {/snippet}
  </CalendarPrimitive.YearSelect>
</span>
