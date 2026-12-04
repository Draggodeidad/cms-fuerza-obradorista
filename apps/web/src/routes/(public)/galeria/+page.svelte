<script lang="ts">
  import CardAlbum from '$lib/components/public/cards/card-album.svelte';
  import Pagination from '$lib/components/public/pagination/pagination.svelte';
  import { publicAlbumsText as t } from '@fo/shared/ui-text/public-albums';
  let { data } = $props();
</script>

<svelte:head>
  {#if data.previous}<link rel="prev" href={data.previous} />{/if}
  {#if data.next}<link rel="next" href={data.next} />{/if}
</svelte:head>
<main id="contenido" class="mx-auto w-full max-w-page-max px-gutter py-2xl">
  <h1 class="text-display-lg md:text-display-xl">{t.title}</h1>
  {#if data.result.items.length}
    <div class="mt-xl grid gap-xl md:grid-cols-3">
      {#each data.result.items as album (album.slug)}<CardAlbum
          {album}
        />{/each}
    </div>
    <div class="mt-xl">
      <Pagination
        page={data.result.page}
        totalPages={data.totalPages}
        url={data.canonical}
      />
    </div>
  {:else}
    <p class="mt-xl text-body-md">{t.empty}</p>
  {/if}
</main>
