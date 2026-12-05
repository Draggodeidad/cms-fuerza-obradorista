<script lang="ts">
  import { Accordion as AccordionPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
  import { cn, type WithoutChild } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    level = 3,
    children,
    ...restProps
  }: WithoutChild<AccordionPrimitive.TriggerProps> & {
    level?: AccordionPrimitive.HeaderProps['level'];
  } = $props();
</script>

<AccordionPrimitive.Header {level} class="flex">
  <AccordionPrimitive.Trigger
    data-slot="accordion-trigger"
    bind:ref
    class={cn(
      'min-h-touch-target',
      'focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:text-muted rounded-lg py-md text-left text-body-sm font-medium hover:underline focus-visible:ring-3 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-md group/accordion-trigger relative flex flex-1 items-start justify-between border border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...restProps}
  >
    {@render children?.()}
    <ChevronDownIcon
      data-slot="accordion-trigger-icon"
      class="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
    />
    <ChevronUpIcon
      data-slot="accordion-trigger-icon"
      class="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
    />
  </AccordionPrimitive.Trigger>
</AccordionPrimitive.Header>
