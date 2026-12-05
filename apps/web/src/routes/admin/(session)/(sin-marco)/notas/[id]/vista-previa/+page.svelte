<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- La redirección incluye el destino de regreso. */
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { call, createApi } from '$lib/api-client';
  import Header from '$lib/components/public/layout/header.svelte';
  import Footer from '$lib/components/public/layout/footer.svelte';
  import ArticleView from '$lib/content/article-view.svelte';
  import type {
    PublicSiteSettings,
    PublicSocialLink,
  } from '@fo/shared/schemas/public';
  import type { PostDetail } from '@fo/shared/schemas/posts';
  import { previewText as t } from '@fo/shared/ui-text/preview';

  let { data } = $props();
  let post = $state<PostDetail | null>(null);
  let loading = $state(true);
  let error = $state('');
  let requestId = $state<string | null>(null);
  const id = $derived(page.params.id ?? '');
  $effect(() => {
    void load(id);
  });
  async function load(postId: string) {
    loading = true;
    const api = createApi(async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id');
      return response;
    });
    const result = await call(
      api.api.admin.posts[':id'].$get({ param: { id: postId }, query: {} }),
    );
    if (result.ok) post = result.data;
    else if (result.error.kind === 'session-expired') {
      await goto(
        `${resolve('/admin/login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`,
      );
    } else if (result.error.kind !== 'gate') {
      error =
        result.error.kind === 'api' && result.error.code === 'NOT_FOUND'
          ? t.notFound
          : result.error.kind === 'api'
            ? result.error.message
            : t.error;
    }
    loading = false;
  }
</script>

<svelte:head>
  <meta name="robots" content="noindex, nofollow" /><title>{t.title}</title>
</svelte:head>
<div class="flex min-h-screen flex-col bg-paper text-ink">
  <div
    class="sticky top-0 z-50 flex min-h-touch-target flex-wrap items-center justify-between gap-sm bg-ink px-gutter py-sm text-body-sm text-paper"
  >
    <p>
      {post ? `${t.title} · ${t[post.status]}` : t.title}
    </p>
    <a
      class="inline-flex min-h-touch-target items-center underline"
      href={resolve('/admin/(session)/(panel)/(gated)/notas/[id]', { id })}
    >
      {t.back}
    </a>
  </div>
  <Header />
  <main
    id="contenido"
    class="mx-auto w-full max-w-page-max flex-1 px-gutter py-xl"
  >
    {#if loading}<p role="status">{t.loading}</p>
    {:else if error}<div role="alert">
        <h1 class="text-headline-md">{error}</h1>
        {#if requestId}<p>{t.requestId} {requestId}</p>{/if}
      </div>
    {:else if post}<ArticleView {post} />{#if !post.contentHtml.trim()}<p
          class="mx-auto mt-xl max-w-reading-max"
        >
          {t.empty}
        </p>{/if}{/if}
  </main>
  <Footer
    settings={data.settings as PublicSiteSettings}
    socialLinks={data.socialLinks as PublicSocialLink[]}
  />
</div>
