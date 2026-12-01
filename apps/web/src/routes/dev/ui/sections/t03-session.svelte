<script lang="ts">
  import { authText as t } from '@fo/shared/ui-text/auth';
  import Turnstile from '$lib/components/admin/turnstile/turnstile.svelte';
  import { Toaster, toast } from '$lib/components/admin/toaster';
  let token = $state('');
  let widget: { reset: () => void };
</script>

<h3 class="text-ui-section">{t.demoTitle}</h3>
<div class="mt-md space-y-md">
  <Turnstile siteKey="1x00000000000000000000AA" bind:token bind:this={widget} />
  <button
    type="button"
    class="min-h-touch-target px-sm underline"
    onclick={() => widget.reset()}
  >
    {t.demoReset}
  </button>
  <button
    type="button"
    class="min-h-touch-target rounded-md bg-primary px-md text-label-md text-on-primary"
    onclick={() => toast.success(t.demoToastMessage)}
  >
    {t.demoToast}
  </button>
  <Toaster />
</div>
