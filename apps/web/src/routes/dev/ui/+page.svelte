<script lang="ts">
  // La rama de desarrollo permite eliminar el catálogo del bundle de producción.
  const catalog = import.meta.env.DEV
    ? import('./sections/_catalog.svelte')
    : null;
</script>

{#if catalog}
  {#await catalog then module}
    <module.default />
  {/await}
{/if}
