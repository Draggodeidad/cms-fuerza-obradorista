<script lang="ts">
  import { commonText } from '@fo/shared/ui-text/common';
  import {
    DateFormatter,
    getLocalTimeZone,
    type DateValue,
  } from '@internationalized/date';
  import CalendarIcon from '@lucide/svelte/icons/calendar';
  import * as Popover from '$lib/components/ui/popover';
  import * as Calendar from '$lib/components/ui/calendar';
  import { Button } from '$lib/components/ui/button';
  let {
    value = $bindable(),
    label,
    placeholder = label ?? commonText.selectDate,
    clearable = false,
  }: {
    value?: DateValue | undefined;
    label?: string;
    placeholder?: string;
    clearable?: boolean;
  } = $props();
  let open = $state(false);
  const formatter = new DateFormatter('es-MX', {
    dateStyle: 'long',
    timeZone: getLocalTimeZone(),
  });
</script>

<div class="flex items-center gap-xs">
  <Popover.Root bind:open>
    <Popover.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          variant="outline"
          class="h-touch-target flex-1 justify-start py-0 text-left"
          aria-label={label}
        >
          <CalendarIcon aria-hidden="true" />
          {value
            ? formatter.format(value.toDate(getLocalTimeZone()))
            : placeholder}
        </Button>
      {/snippet}
    </Popover.Trigger>
    <Popover.Content class="w-calendar-max p-xs">
      <Calendar.Calendar
        class="p-xs"
        type="single"
        {...value === undefined ? {} : { value }}
        onValueChange={(next) => {
          value = next;
          open = false;
        }}
      />
    </Popover.Content>
  </Popover.Root>
  {#if clearable && value}
    <Button
      variant="ghost"
      onclick={() => {
        value = undefined;
      }}
    >
      {commonText.clearDate}
    </Button>
  {/if}
</div>
