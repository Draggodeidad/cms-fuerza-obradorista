<script lang="ts">
  import { authDemoText as t } from '@fo/shared/ui-text/auth';
  import { Button } from '$lib/components/ui/button';
  import Turnstile from '$lib/components/admin/turnstile/turnstile.svelte';
  import { Toaster, toast } from '$lib/components/admin/toaster';
  let token = $state('');
  let widget: { reset: () => void };
</script>

<h3 class="text-ui-section">{t.demoTitle}</h3>
<div class="mt-md space-y-md">
  <Turnstile siteKey="1x00000000000000000000AA" bind:token bind:this={widget} />
  <div class="flex flex-wrap gap-sm">
    <Button variant="outline" onclick={() => widget.reset()}>
      {t.demoReset}
    </Button>
    <Button onclick={() => toast.success(t.demoToastMessage)}>
      {t.demoToast}
    </Button>
    <Button variant="outline" onclick={() => toast.error(t.demoErrorMessage)}>
      {t.demoError}
    </Button>
    <Button variant="outline" onclick={() => toast.info(t.demoInfoMessage)}>
      {t.demoInfo}
    </Button>
    <Button
      variant="outline"
      onclick={() =>
        toast(t.demoActionMessage, {
          action: { label: t.demoUndo, onClick: () => {} },
        })}
    >
      {t.demoAction}
    </Button>
  </div>
  <Toaster />
</div>
