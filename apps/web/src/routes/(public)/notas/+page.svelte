<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL de categorías se construyen desde datos públicos. */
  import { resolve } from '$app/paths';
  import CardNews from '$lib/components/public/cards/card-news.svelte';
  import Pagination from '$lib/components/public/pagination/pagination.svelte';
  import { publicPostsText as t } from '@fo/shared/ui-text/public-posts';
  let { data } = $props();
  const base = resolve('/(public)/[...path]', { path: 'notas' });
</script>

<svelte:head>
  {#if data.previous}<link rel="prev" href={data.previous} />{/if}
  {#if data.next}<link rel="next" href={data.next} />{/if}
</svelte:head>
<main id="contenido" class="mx-auto w-full max-w-page-max px-gutter py-2xl">
  <h1 class="text-display-lg md:text-display-xl">{t.title}</h1>
  <nav
    aria-label={t.categories}
    class="mt-xl flex gap-sm overflow-x-auto pb-sm"
  >
    <a
      href={base}
      aria-current={data.category === null ? 'page' : undefined}
      class="inline-flex min-h-touch-target shrink-0 items-center rounded-full border border-rule px-md text-label-md {data.category ===
      null
        ? 'bg-primary text-on-primary'
        : 'text-primary'}"
    >
      {t.all}
    </a>
    {#each data.categories as category (category.slug)}
      <a
        href={`${base}?categoria=${encodeURIComponent(category.slug)}`}
        aria-current={data.category === category.slug ? 'page' : undefined}
        class="inline-flex min-h-touch-target shrink-0 items-center rounded-full border border-rule px-md text-label-md {data.category ===
        category.slug
          ? 'bg-primary text-on-primary'
          : 'text-primary'}"
      >
        {category.name}
      </a>
    {/each}
  </nav>
  {#if data.result.items.length}
    <div class="mt-xl grid gap-xl md:grid-cols-3">
      {#each data.result.items as post (post.slug)}<CardNews {post} />{/each}
    </div>
    <div class="mt-xl">
      <Pagination
        page={data.result.page}
        totalPages={data.totalPages}
        url={data.canonical}
      />
    </div>
  {:else}
    <p class="mt-xl text-body-md">
      {data.category ? t.emptyCategory : t.empty}
    </p>
  {/if}
</main>
