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
  .reading :global(li + li) {
    margin-block-start: var(--spacing-sm);
  }
  .reading :global(li > p) {
    margin-block: 0;
  }
  .reading :global(.embed-facade) {
    --embed-video-padding: calc(100% * 9 / 16);
    --embed-vertical-padding: calc(100% * 16 / 9);
    --embed-post-height: var(--spacing-dialog-max);
    --embed-vertical-max: calc(var(--spacing-calendar-max) + var(--spacing-lg));
    --embed-post-max: calc(
      var(--spacing-dialog-max) + var(--spacing-xl) + var(--spacing-lg)
    );
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    background: var(--color-ink);
    color: var(--color-paper);
    border-radius: var(--radius-md);
  }
  .reading :global(.embed-facade[data-kind='vertical']) {
    max-width: var(--embed-vertical-max);
    margin-inline: auto;
  }
  .reading :global(.embed-facade[data-kind='post']) {
    max-width: var(--embed-post-max);
    margin-inline: auto;
  }
  .reading :global(.embed-brand) {
    order: 0;
    font-weight: bold;
  }
  .reading :global(.embed-facade a) {
    order: 2;
    color: var(--color-paper);
    display: inline-flex;
    align-items: center;
    min-height: var(--spacing-touch-target);
  }
  .reading :global(.embed-facade button),
  .reading :global(.embed-facade > img) {
    display: none;
  }
  .reading :global(.embed-facade.is-enhanced button),
  .reading :global(.embed-frame) {
    order: 1;
    display: block;
    position: relative;
    width: 100%;
    height: var(--embed-post-height);
    background: var(--color-surface-sunken);
    border: 0;
    border-radius: var(--radius-sm);
    overflow: hidden;
  }
  .reading :global(.embed-facade.is-enhanced button) {
    cursor: pointer;
  }
  .reading :global(.embed-facade :focus-visible) {
    outline: var(--spacing-xs) solid var(--color-paper);
    outline-offset: var(--spacing-xs);
  }
  .reading :global(.embed-facade[data-kind='video'] button),
  .reading :global(.embed-facade[data-kind='video'] .embed-frame) {
    height: 0;
    padding-bottom: var(--embed-video-padding);
  }
  .reading :global(.embed-facade[data-kind='vertical'] button),
  .reading :global(.embed-facade[data-kind='vertical'] .embed-frame) {
    height: 0;
    padding-bottom: var(--embed-vertical-padding);
  }
  .reading :global(.embed-facade button img),
  .reading :global(.embed-frame iframe) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border: 0;
  }
  .reading :global(.embed-facade button span) {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: max-content;
    max-width: 100%;
    padding: var(--spacing-sm) var(--spacing-md);
    background: var(--color-primary);
    color: var(--color-on-primary);
    border-radius: var(--radius-md);
  }
  .reading :global(.embed-error-icon) {
    display: inline-block;
    width: var(--spacing-md);
    height: var(--spacing-md);
    color: var(--color-error);
    margin-inline-end: var(--spacing-xs);
  }
  .reading :global(.embed-widget) {
    order: 1;
    min-height: var(--embed-post-height);
  }
</style>
