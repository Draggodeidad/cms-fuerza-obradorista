<script lang="ts">
  // La página consumidora activa CSR; sin CSR o JavaScript queda el enlace original.
  import type { PublicPost } from '@fo/shared/schemas/public';
  import type { PostDetail } from '@fo/shared/schemas/posts';
  import { formatDate } from '$lib/format';
  import { embedFacade } from './embed-facade';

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
  {#key post.contentHtml}
    <div
      class="reading mt-xl text-body-lg [&_h2]:text-headline-lg [&_h3]:text-headline-md [&_figcaption]:text-body-sm"
      use:embedFacade
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- HTML generado y saneado por el servidor. -->
      {@html post.contentHtml}
    </div>
  {/key}
</article>

<style>
  .reading :global(p),
  .reading :global(ul),
  .reading :global(ol),
  .reading :global(blockquote),
  .reading :global(figure),
  .reading :global(hr) {
    margin-block: var(--spacing-lg);
  }
  .reading {
    overflow-wrap: anywhere;
  }
  .reading :global(h2),
  .reading :global(h3) {
    margin-block: var(--spacing-xl) var(--spacing-md);
  }
  .reading :global(ul),
  .reading :global(ol) {
    padding-inline-start: var(--spacing-lg);
  }
  .reading :global(ul) {
    list-style: disc;
  }
  .reading :global(ol) {
    list-style: decimal;
  }
  .reading :global(blockquote) {
    border-inline-start: var(--spacing-xs) solid var(--color-primary);
    padding-inline-start: var(--spacing-md);
  }
  .reading :global(a) {
    color: var(--color-primary);
    text-decoration: underline;
    display: inline-flex;
    align-items: center;
    min-height: var(--spacing-touch-target);
  }
  .reading :global(img) {
    max-width: 100%;
    height: auto;
  }
  .reading :global(figcaption) {
    color: var(--color-muted);
  }
  .reading :global(hr) {
    border: 0;
    border-top: 1px solid var(--color-rule);
  }
  .reading :global(.embed-facade) {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    background: var(--color-ink);
    color: var(--color-paper);
    border-radius: var(--radius-md);
  }
  .reading :global(.embed-facade a) {
    color: var(--color-paper);
    min-height: var(--spacing-touch-target);
    display: inline-flex;
    align-items: center;
  }
  .reading :global(.embed-facade button) {
    display: none;
  }
  .reading :global(.embed-facade img) {
    display: none;
  }
  .reading :global(.embed-facade.is-enhanced button) {
    display: block;
    min-height: var(--spacing-touch-target);
    background: var(--color-paper);
    color: var(--color-ink);
    padding: var(--spacing-sm);
    cursor: pointer;
    width: 100%;
    aspect-ratio: 16 / 9;
  }
  .reading :global(.embed-facade iframe) {
    width: 100%;
    aspect-ratio: 16 / 9;
    border: 0;
  }
</style>
