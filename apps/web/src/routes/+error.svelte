<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL dinámicas usan resolve o son externas. */
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import Logo from '$lib/components/public/layout/logo.svelte';
  import { publicText as t } from '@fo/shared/ui-text/public';
</script>

<svelte:head>
  <title>{page.status === 404 ? t.notFound : t.errorTitle} · {t.brand}</title
  ><meta name="robots" content="noindex" />
</svelte:head>
<main
  id="contenido"
  class="mx-auto flex w-full flex-1 {!page.data.settings
    ? 'min-h-screen'
    : 'min-h-0'} max-w-reading-max flex-col items-center justify-center gap-lg bg-paper px-gutter py-4xl text-center text-ink"
>
  {#if !page.data.settings}<Logo />{/if}
  <CircleAlert aria-hidden="true" class="size-xl text-primary" />
  <h1 class="text-headline-lg">
    {page.status === 404 ? t.notFound : t.errorTitle}
  </h1>
  <p class="text-body-lg">
    {page.status === 404 ? t.notFoundDescription : t.error}
  </p>
  <div class="flex w-full flex-col justify-center gap-md sm:flex-row">
    {#if page.status !== 404}<a
        href={resolve('/(public)/[...path]', {
          path: page.url.pathname.slice(1),
        }) + page.url.search}
        class="inline-flex min-h-touch-target items-center justify-center bg-primary px-lg text-on-primary"
      >
        {t.retry}
      </a>{/if}
    <a
      href={resolve('/(public)')}
      class="inline-flex min-h-touch-target items-center justify-center bg-primary px-lg text-on-primary"
    >
      {t.home}
    </a>
    {#if page.status === 404}<a
        href={resolve('/(public)/[...path]', { path: 'notas' })}
        class="inline-flex min-h-touch-target items-center justify-center border border-primary px-lg text-primary"
      >
        {t.notes}
      </a>{/if}
  </div>
</main>
