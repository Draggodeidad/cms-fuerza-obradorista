<script lang="ts">
  import type { DateValue } from '@internationalized/date';
  import * as Popover from '$lib/components/ui/popover';
  import * as Calendar from '$lib/components/ui/calendar';
  import { Button } from '$lib/components/ui/button';
  let {
    value = $bindable(),
    label,
  }: { value?: DateValue | undefined; label: string } = $props();
  let open = $state(false);
</script>

<Popover.Root bind:open>
  <Popover.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="outline">
        {value ? value.toString() : label}
      </Button>
    {/snippet}
  </Popover.Trigger>
  <Popover.Content class="w-calendar-max p-xs" collisionPadding={16}>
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
