<script lang="ts">
  import { cn, type WithElementRef } from '$lib/utils.js';
  import type {
    HTMLInputAttributes,
    HTMLInputTypeAttribute,
  } from 'svelte/elements';

  type InputType = Exclude<HTMLInputTypeAttribute, 'file'>;

  type Props = WithElementRef<
    Omit<HTMLInputAttributes, 'type'> &
      (
        | { type: 'file'; files?: FileList | null }
        | { type?: InputType; files?: undefined }
      )
  >;

  let {
    ref = $bindable(null),
    value = $bindable(),
    type,
    files = $bindable(),
    class: className,
    'data-slot': dataSlot = 'input',
    ...restProps
  }: Props = $props();
</script>

{#if type === 'file'}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'h-touch-target w-full min-w-0 rounded-md border border-subtle aria-invalid:border-error bg-surface p-0 text-body-md text-ink file:mr-sm file:h-full file:border-0 file:border-r file:border-subtle file:bg-surface-sunken file:px-control-padding file:text-label-md file:text-ink disabled:opacity-50',
      className,
    )}
    type="file"
    bind:files
    bind:value
    {...restProps}
  />
{:else}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'h-touch-target w-full min-w-0 rounded-md border border-subtle aria-invalid:border-error bg-surface [&[readonly]:not(:disabled)]:bg-surface-sunken aria-readonly:bg-surface-sunken px-control-padding text-body-md text-ink placeholder:text-subtle disabled:opacity-50',
      className,
    )}
    {type}
    bind:value
    {...restProps}
  />
{/if}
