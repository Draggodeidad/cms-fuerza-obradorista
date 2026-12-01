<script lang="ts">
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { Button } from '$lib/components/ui/button';
  import { commonText } from '@fo/shared/ui-text/common';
  let { message, onRetry }: { message: string; onRetry: () => void } = $props();
</script>

<div
  role="alert"
  class="flex flex-wrap items-center gap-sm rounded-md border border-error bg-error-soft p-md text-error"
>
  <CircleAlert aria-hidden="true" /><span>{message}</span><Button
    variant="outline"
    onclick={onRetry}
  >
    {commonText.retry}
  </Button>
</div>
