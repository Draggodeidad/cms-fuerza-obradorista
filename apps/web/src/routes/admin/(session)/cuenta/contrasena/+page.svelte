<script lang="ts">
  import { passwordText as t } from '@fo/shared/ui-text/password';
  import PasswordForm from '$lib/components/admin/password-form/password-form.svelte';
  import { Button } from '$lib/components/ui/button';
  import { createAuth } from '$lib/api-client';
  import { nextStep } from '$lib/session/next-step';
  import { readSession } from '$lib/session/read-session';
  let { data } = $props();
  async function complete() {
    const step = nextStep(await readSession(fetch));
    window.location.assign(step === 'ok' ? '/admin' : step);
  }
  async function signOut() {
    await createAuth().signOut();
    window.location.assign('/admin/login');
  }
</script>

<svelte:head><title>{t.title}</title></svelte:head>

<main class="mx-auto flex max-w-reading-max flex-col gap-lg p-lg">
  <h1 class="text-ui-title">{t.title}</h1>
  <p class="text-body-md">{t.intro}</p>
  <p class="text-body-md break-words">
    {data.user.name}<br />{data.user.email}
  </p>
  <PasswordForm siteKey={data.turnstileSiteKey} onsuccess={complete} />
  <Button variant="outline" onclick={signOut}>{t.logout}</Button>
</main>
