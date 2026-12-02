<script lang="ts">
  import { publicDemoText as t } from '@fo/shared/ui-text/public';
  import CardNews from '$lib/components/public/cards/card-news.svelte';
  import CardAlbum from '$lib/components/public/cards/card-album.svelte';
  import Pagination from '$lib/components/public/pagination/pagination.svelte';
  import full from '../../../../../scripts/horizontal.png?url';
  import thumb from '../../../../../scripts/miniatura.png?url';
  const media = {
    id: 'demo',
    url: full,
    thumbUrl: thumb,
    width: 1920,
    height: 1080,
    altText: t.album,
    credit: null,
  };
  const date = new Date().toISOString();
  const post = {
    slug: 'ejemplo',
    title: t.news,
    excerpt: '',
    cover: media,
    category: { slug: 'noticias', name: t.category },
    isFeatured: false,
    publishedAt: date,
    updatedAt: date,
  };
  const album = {
    slug: 'ejemplo',
    title: t.album,
    description: '',
    cover: media,
    eventDate: null,
    location: null,
    publishedAt: date,
    updatedAt: date,
  };
</script>

<section class="bg-paper p-md text-ink">
  <h2 class="text-headline-lg">{t.title}</h2>
  <div class="mt-lg grid gap-lg md:grid-cols-3">
    <CardNews {post} />
    <CardNews post={{ ...post, cover: null }} />
    <CardAlbum {album} />
  </div>
  <div class="mt-lg">
    <Pagination page={2} totalPages={3} url="/notas?categoria=noticias" />
  </div>
</section>
