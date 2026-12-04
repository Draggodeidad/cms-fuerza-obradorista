<script lang="ts">
  // La página consumidora activa CSR; sin CSR o JavaScript queda el enlace original.
  import type { PublicPost } from '@fo/shared/schemas/public';
  import type { PostDetail } from '@fo/shared/schemas/posts';
  import { formatDate } from '$lib/format';
  import ContentBody from './content-body.svelte';

  let { post }: { post: PublicPost | PostDetail } = $props();
</script>

<article class="article-view mx-auto max-w-reading-max text-ink">
  <header class="flex flex-col gap-md">
    <p class="text-kicker uppercase text-primary">{post.category.name}</p>
    <h1 class="text-headline-xl">{post.title}</h1>
    {#if post.publishedAt}<time
        class="text-body-sm text-muted"
        datetime={post.publishedAt}
      >
        {formatDate(post.publishedAt)}
      </time>{/if}
    {#if post.cover}
      <figure>
        <img
          class="h-auto w-full"
          src={post.cover.url}
          srcset={`${post.cover.thumbUrl} 400w, ${post.cover.url} 1920w`}
          width={post.cover.width}
          height={post.cover.height}
          alt={post.cover.altText}
          fetchpriority="high"
        />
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
