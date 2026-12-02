<script lang="ts">
  import { page } from '$app/state';
  import { shellText as text } from '@fo/shared/ui-text/shell';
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
</main>
