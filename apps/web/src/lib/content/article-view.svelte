<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- La ruta resuelta incluye el filtro de categoría. */
  // La página consumidora activa CSR; sin CSR o JavaScript queda el enlace original.
  import { resolve } from '$app/paths';
  import type { PublicPost } from '@fo/shared/schemas/public';
  import type { PostDetail } from '@fo/shared/schemas/posts';
  import { formatDate } from '$lib/format';
  import ContentBody from './content-body.svelte';
  import ResponsiveImage from '$lib/components/public/media/responsive-image.svelte';

  let { post }: { post: PublicPost | PostDetail } = $props();
</script>

<article class="article-view mx-auto max-w-reading-max text-ink">
  <header class="flex flex-col gap-md">
    <a
      href={`${resolve('/(public)/[...path]', { path: 'notas' })}?categoria=${encodeURIComponent(post.category.slug)}`}
      class="inline-flex min-h-touch-target items-center self-start text-kicker uppercase text-primary focus-visible:outline-focus"
    >
      {post.category.name}
    </a>
    <h1 class="break-words text-headline-xl">{post.title}</h1>
    {#if post.publishedAt}<time
        class="text-body-sm text-muted"
        datetime={post.publishedAt}
      >
        {formatDate(post.publishedAt)}
      </time>{/if}
    {#if post.cover}
      <figure>
        <div class="cover">
          <ResponsiveImage
            media={post.cover}
            priority
            sizes="(max-width: 712px) calc(100vw - 32px), 680px"
          />
        </div>
        {#if post.cover.credit}<figcaption
            class="mt-sm text-body-sm text-muted"
          >
            {post.cover.credit}
          </figcaption>{/if}
      </figure>
    {/if}
  </header>
  <ContentBody html={post.contentHtml} class="mt-xl" />
</article>

<style>
  .cover :global(img) {
    height: auto;
  }
</style>
