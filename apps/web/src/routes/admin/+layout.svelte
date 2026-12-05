<script lang="ts">
  import { onMount } from 'svelte';
  import { Toaster, toast } from '$lib/components/admin/toaster';
  import { authText } from '@fo/shared/ui-text/auth';
  import { commonText } from '@fo/shared/ui-text/common';
  import { readSession } from '$lib/session/read-session';
  import { nextStep } from '$lib/session/next-step';
  let { children } = $props();
  onMount(() => {
    async function refreshGate() {
      try {
        const step = nextStep(await readSession(fetch));
        if (step !== 'ok') window.location.assign(step);
      } catch {
        toast.error(authText.sessionReadError, {
          duration: Infinity,
          action: {
            label: commonText.retry,
            onClick: () => void refreshGate(),
          },
        });
      }
    }
    const listener = () => {
      void refreshGate();
    };
    window.addEventListener('fo:session-gate', listener);
    return () => window.removeEventListener('fo:session-gate', listener);
  });
</script>

{@render children()}
<Toaster />
