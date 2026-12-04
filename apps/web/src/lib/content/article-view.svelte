<script lang="ts">
  // La página consumidora activa CSR; sin CSR o JavaScript queda el enlace original.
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
      href={`/notas?categoria=${encodeURIComponent(post.category.slug)}`}
      class="inline-flex min-h-touch-target items-center self-start text-kicker uppercase text-primary focus-visible:outline-focus"
    >
      {post.category.name}
    </a>
    <h1 class="text-headline-xl">{post.title}</h1>
    {#if post.publishedAt}<time
        class="text-body-sm text-muted"
        datetime={post.publishedAt}
      >
        {formatDate(post.publishedAt)}
      </time>{/if}
    {#if post.cover}
      <figure>
        <div style:aspect-ratio={`${post.cover.width} / ${post.cover.height}`}>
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
