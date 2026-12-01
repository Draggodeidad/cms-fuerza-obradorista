<script lang="ts">
  import { onMount } from 'svelte';
  import { Toaster } from '$lib/components/admin/toaster';
  import { readSession } from '$lib/session/read-session';
  import { nextStep } from '$lib/session/next-step';
  let { children } = $props();
  onMount(() => {
    async function refreshGate() {
      try {
        const step = nextStep(await readSession(fetch));
        if (step !== 'ok') window.location.assign(step);
      } catch {
        /* Keep the current work when the session cannot be read. */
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
