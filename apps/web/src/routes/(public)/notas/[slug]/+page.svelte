<script lang="ts">
  import enhanceUrl from '$lib/enhance/post.ts?worker&url';
  import ArticleView from '$lib/content/article-view.svelte';
  import Share from '$lib/components/public/post/share.svelte';
  import CardNews from '$lib/components/public/cards/card-news.svelte';
  import { publicPostText as t } from '@fo/shared/ui-text/public-post';
  let { data } = $props();
</script>

<svelte:head>
  <script type="module" src={enhanceUrl}></script>
  <meta property="article:published_time" content={data.post.publishedAt} />
</svelte:head>
<main id="contenido" class="mx-auto w-full max-w-page-max px-gutter py-2xl">
  <ArticleView post={data.post} />
  <Share url={data.canonical} title={data.post.title} />
  {#if data.related.length}
    <section
      aria-labelledby="related-heading"
      class="mt-2xl border-t border-rule pt-xl"
    >
      <h2 id="related-heading" class="text-headline-lg">{t.related}</h2>
      <div class="mt-lg grid gap-xl wrap-anywhere md:grid-cols-3">
        {#each data.related as post (post.slug)}<div
            class="min-w-0 [&_h2_a]:max-w-full [&_h2_span]:wrap-anywhere"
          >
            <CardNews {post} />
          </div>{/each}
      </div>
    </section>
  {/if}
</main>
