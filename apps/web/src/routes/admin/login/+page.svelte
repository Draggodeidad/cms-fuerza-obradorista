<script lang="ts">
  import { page } from '$app/state';
  import LoginForm from '$lib/components/admin/login-form/login-form.svelte';
  import { loginText } from '@fo/shared/ui-text/login';
  let { data } = $props();
</script>

<svelte:head><title>{loginText.title}</title></svelte:head>
<main
  class="flex min-h-screen items-start justify-center bg-surface-sunken px-gutter py-2xl text-ink"
>
  <LoginForm
    siteKey={data.turnstileSiteKey}
    redirectTo={page.url.searchParams.get('redirectTo')}
  />
</main>
