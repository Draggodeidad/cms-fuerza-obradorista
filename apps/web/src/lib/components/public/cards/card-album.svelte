<script lang="ts">
  import type { PublicAlbumSummary } from '@fo/shared/schemas/public';
  import { formatEventDate } from '$lib/format';
  import ResponsiveImage from '../media/responsive-image.svelte';
  let { album }: { album: PublicAlbumSummary } = $props();
</script>

<article class="min-w-0 border-b border-rule pb-lg">
  {#if album.cover}<a
      href={`/galeria/${album.slug}`}
      tabindex="-1"
      aria-hidden="true"
      class="block aspect-video overflow-hidden"
    >
      <ResponsiveImage
        media={album.cover}
        sizes="(min-width: 768px) 33vw, 100vw"
      />
    </a>{/if}
  <h2 class="mt-md text-headline-sm">
    <a class="break-words hover:underline" href={`/galeria/${album.slug}`}>
      {album.title}
    </a>
  </h2>
  {#if album.eventDate}<time
      class="mt-sm block text-body-sm text-muted"
      datetime={album.eventDate}
    >
      {formatEventDate(album.eventDate)}
    </time>{/if}
  {#if album.location}<p class="mt-sm text-body-sm text-muted">
      {album.location}
    </p>{/if}
</article>
