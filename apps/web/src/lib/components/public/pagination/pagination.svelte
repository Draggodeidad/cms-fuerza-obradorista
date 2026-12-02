<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL dinámicas usan resolve o son externas. */
  import { resolve } from '$app/paths';
  import { publicText as t } from '@fo/shared/ui-text/public';
  let {
    page,
    totalPages,
    url,
  }: { page: number; totalPages: number; url: string } = $props();
  function link(number: number) {
    const parsed = new URL(url, 'https://local.invalid');
    if (number === 1) parsed.searchParams.delete('pagina');
    else parsed.searchParams.set('pagina', String(number));
    return (
      resolve('/(public)/[...path]', { path: parsed.pathname.slice(1) }) +
      parsed.search
    );
  }
</script>

{#if totalPages > 1}<nav
    aria-label={t.pagination}
    class="flex flex-wrap items-center gap-md"
  >
    {#if page > 1}<a
        href={link(page - 1)}
        class="inline-flex min-h-touch-target items-center px-sm text-primary underline"
      >
        {t.previous}
      </a>{/if}
    <span aria-current="page">{t.page} {page} / {totalPages}</span>
    {#if page < totalPages}<a
        href={link(page + 1)}
        class="inline-flex min-h-touch-target items-center px-sm text-primary underline"
      >
        {t.next}
      </a>{/if}
  </nav>{/if}
