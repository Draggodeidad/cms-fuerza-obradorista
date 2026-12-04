<script lang="ts">
  import { formatEventDate } from '$lib/format';
  import Lightbox from '$lib/components/public/lightbox/lightbox.svelte';
  import { publicAlbumText as t } from '@fo/shared/ui-text/public-album';
  let { data } = $props();
</script>

<main id="contenido" class="mx-auto w-full max-w-page-max px-gutter py-2xl">
  <header class="max-w-reading-max border-b border-rule pb-xl">
    <h1 class="break-words text-display-lg">{data.album.title}</h1>
    {#if data.album.description}<p
        class="mt-lg whitespace-pre-line text-body-lg"
      >
        {data.album.description}
      </p>{/if}
    {#if data.album.eventDate || data.album.location}
      <p class="mt-md text-body-sm text-muted">
        {#if data.album.eventDate}<time datetime={data.album.eventDate}>
            {formatEventDate(data.album.eventDate)}
          </time>{/if}
        {#if data.album.eventDate && data.album.location}
          ·
        {/if}{data.album.location ?? ''}
      </p>
    {/if}
  </header>
  {#if data.album.photos.length}
    <Lightbox photos={data.album.photos} />
  {:else}
    <p class="py-xl text-body-md">{t.empty}</p>
  {/if}
</main>
