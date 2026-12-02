<script lang="ts">
  import { page } from '$app/state';
  import { publicText as t } from '@fo/shared/ui-text/public';
</script>

<svelte:head>
  <title>{page.status === 404 ? t.notFound : t.errorTitle} · {t.brand}</title
  ><meta name="robots" content="noindex" />
</svelte:head>
<main
  id="contenido"
  class="mx-auto flex min-h-screen max-w-reading-max flex-col items-center justify-center gap-lg bg-paper px-gutter py-4xl text-center text-ink"
>
  <span aria-hidden="true" class="text-headline-xl text-primary">!</span>
  <h1 class="text-headline-lg">
    {page.status === 404 ? t.notFound : t.errorTitle}
  </h1>
  <p class="text-body-lg">
    {page.status === 404 ? t.notFoundDescription : t.error}
  </p>
  <div class="flex w-full flex-col justify-center gap-md sm:flex-row">
    {#if page.status !== 404}<a
        href={page.url.pathname + page.url.search}
        class="inline-flex min-h-touch-target items-center justify-center bg-primary px-lg text-on-primary"
      >
        {t.retry}
      </a>{/if}
    <a
      href="/"
      class="inline-flex min-h-touch-target items-center justify-center bg-primary px-lg text-on-primary"
    >
      {t.home}
    </a>
    {#if page.status === 404}<a
        href="/notas"
        class="inline-flex min-h-touch-target items-center justify-center border border-primary px-lg text-primary"
      >
        {t.notes}
      </a>{/if}
  </div>
</main>
