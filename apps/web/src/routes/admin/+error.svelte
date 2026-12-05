<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { shellText as text } from '@fo/shared/ui-text/shell';
  const requestId = $derived(
    page.error &&
      'requestId' in page.error &&
      typeof page.error.requestId === 'string'
      ? page.error.requestId
      : null,
  );
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
</script>

<svelte:head>
  <title>{page.status === 404 ? text.notFound : text.error}</title>
</svelte:head>
<main class="p-lg">
  <CircleAlert aria-hidden="true" class="text-error" />
  <h1 class="text-ui-title">
    {page.status === 404 ? text.notFound : text.error}
  </h1>
  <p class="mt-sm text-body-md">
    {page.status === 404 ? text.notFoundDescription : text.errorDescription}
  </p>
  {#if requestId}<p class="mt-sm text-body-sm">
      {text.requestId}: {requestId}
    </p>{/if}
  <a
    class="mt-md inline-flex min-h-touch-target items-center underline"
    href={resolve('/admin/(session)/(panel)/(gated)')}
  >
    {text.backHome}
  </a>
</main>
