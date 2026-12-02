<script lang="ts">
  let { data } = $props();
</script>

{#if data.settings}
  <main id="contenido" class="mx-auto max-w-page-max px-gutter py-4xl">
    <h1 class="text-headline-xl">{data.settings.siteName}</h1>
    <p class="mt-md text-body-lg">{data.settings.tagline}</p>
  </main>
{/if}
