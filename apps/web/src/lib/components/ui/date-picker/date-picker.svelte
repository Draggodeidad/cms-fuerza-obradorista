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
    disabled = false,
    readonly = false,
    invalid = false,
    id,
    'aria-describedby': describedBy,
    minValue,
    maxValue,
  }: {
    value?: DateValue | undefined;
    label?: string;
    placeholder?: string;
    clearable?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    invalid?: boolean;
    id?: string;
    'aria-describedby'?: string | undefined;
    minValue?: DateValue;
    maxValue?: DateValue;
  } = $props();
  let open = $state(false);
  const formatter = new DateFormatter('es-MX', {
    dateStyle: 'long',
    timeZone: getLocalTimeZone(),
  });
  const formatted = $derived(
    value ? formatter.format(value.toDate(getLocalTimeZone())) : undefined,
  );
</script>

<div class="flex items-center gap-xs">
  <Popover.Root bind:open>
    <Popover.Trigger disabled={disabled || readonly}>
      {#snippet child({ props })}
        <Button
          {...props}
          variant="outline"
          class="h-touch-target flex-1 justify-start py-0 text-left {invalid
            ? 'border-error'
            : ''} {readonly ? 'bg-surface-sunken disabled:opacity-100' : ''}"
          {id}
          disabled={disabled || readonly}
          aria-disabled={readonly || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-label={label
            ? `${label}${formatted ? `: ${formatted}` : ''}`
            : undefined}
        >
          <CalendarIcon aria-hidden="true" />
          {formatted ?? placeholder}
        </Button>
      {/snippet}
    </Popover.Trigger>
    <Popover.Content class="w-calendar-max p-xs">
      <Calendar.Calendar
        class="p-xs"
        type="single"
        {...minValue ? { minValue } : {}}
        {...maxValue ? { maxValue } : {}}
        {...value === undefined ? {} : { value }}
        onValueChange={(next) => {
          value = next;
          open = false;
        }}
      />
    </Popover.Content>
  </Popover.Root>
  {#if clearable && value && !disabled && !readonly}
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
