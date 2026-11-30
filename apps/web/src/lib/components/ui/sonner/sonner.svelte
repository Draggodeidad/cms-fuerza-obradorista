<script lang="ts">
  import {
    Toaster as Sonner,
    type ToasterProps as SonnerProps,
  } from 'svelte-sonner';
  import Loader2Icon from '@lucide/svelte/icons/loader-2';
  import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
  import OctagonXIcon from '@lucide/svelte/icons/octagon-x';
  import InfoIcon from '@lucide/svelte/icons/info';
  import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';

  let { ...restProps }: SonnerProps = $props();
</script>

<Sonner
  theme="light"
  class="toaster group"
  style="--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);"
  toastOptions={{
    classes: {
      toast: 'cn-toast',
    },
  }}
  {...restProps}
>
  {#snippet loadingIcon()}
    <Loader2Icon class="size-md animate-spin" />
  {/snippet}
  {#snippet successIcon()}
    <CircleCheckIcon class="size-md" />
  {/snippet}
  {#snippet errorIcon()}
    <OctagonXIcon class="size-md" />
  {/snippet}
  {#snippet infoIcon()}
    <InfoIcon class="size-md" />
  {/snippet}
  {#snippet warningIcon()}
    <TriangleAlertIcon class="size-md" />
  {/snippet}
</Sonner>
