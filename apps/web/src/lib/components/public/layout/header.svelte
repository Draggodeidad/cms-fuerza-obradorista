<script lang="ts">
  import { publicText as t } from '@fo/shared/ui-text/public';
</script>

<a
  href="#contenido"
  class="sr-only focus:not-sr-only focus:inline-flex focus:min-h-touch-target focus:items-center focus:px-md"
>
  {t.skip}
</a>
<header class="bg-paper text-ink">
  <div
    class="mx-auto flex max-w-page-max items-center justify-between gap-md px-gutter py-md"
  >
    <a
      href="/"
      aria-label={t.brand}
      class="flex min-h-touch-target min-w-0 flex-col justify-center leading-none"
    >
      <span class="font-display text-headline-lg">{t.brandFirst}</span>
      <span class="font-bold tracking-wider text-primary">{t.brandSecond}</span>
    </a>
    <nav aria-label={t.navigation} class="hidden gap-md md:flex">
      {#each t.links as link}<a
          class="inline-flex min-h-touch-target items-center px-sm font-semibold hover:text-primary"
          href={link.href}
        >
          {link.label}
        </a>{/each}
    </nav>
    <details class="relative md:hidden">
      <summary
        class="flex min-h-touch-target cursor-pointer items-center px-md font-semibold text-primary"
      >
        {t.menu}
      </summary>
      <nav
        aria-label={t.navigation}
        class="absolute right-0 z-10 flex min-w-menu-min flex-col border border-rule bg-paper p-sm"
      >
        {#each t.links as link}<a
            class="flex min-h-touch-target items-center px-sm"
            href={link.href}
          >
            {link.label}
          </a>{/each}
      </nav>
    </details>
  </div>
  <div class="border-t border-ink"></div>
  <div class="h-xs bg-primary"></div>
</header>
