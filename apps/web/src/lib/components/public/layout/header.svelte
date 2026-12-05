<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL dinámicas usan resolve o son externas. */
  import Logo from './logo.svelte';
  import Menu from '@lucide/svelte/icons/menu';
  import X from '@lucide/svelte/icons/x';
  import { resolve } from '$app/paths';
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
    class="header-inner mx-auto flex max-w-page-max items-center justify-between gap-md px-gutter py-md"
  >
    <Logo />
    <nav aria-label={t.navigation} class="hidden gap-md md:flex">
      {#each t.links as link (link.href)}<a
          class="inline-flex min-h-touch-target items-center px-sm font-semibold hover:text-primary"
          href={resolve('/(public)') + link.href.slice(1)}
        >
          {link.label}
        </a>{/each}
    </nav>
    <button
      type="button"
      popovertarget="public-menu"
      class="menu-trigger inline-flex min-h-touch-target items-center gap-sm px-md font-semibold text-primary md:hidden"
    >
      <Menu aria-hidden="true" />
      {t.menu}
    </button>
    <nav
      id="public-menu"
      popover="auto"
      aria-label={t.navigation}
      class="mobile-menu border border-rule bg-paper p-lg text-ink md:hidden"
    >
      <div class="flex items-center justify-between gap-md">
        <Logo />
        <button
          type="button"
          popovertarget="public-menu"
          popovertargetaction="hide"
          aria-label={t.closeMenu}
          class="menu-close inline-flex min-h-touch-target min-w-touch-target items-center justify-center text-primary"
        >
          <X aria-hidden="true" />
        </button>
      </div>
      <div class="mt-md flex flex-col">
        {#each t.links as link (link.href)}<a
            class="flex min-h-touch-target items-center border-b border-rule px-sm font-semibold"
            href={resolve('/(public)') + link.href.slice(1)}
          >
            {link.label}
          </a>{/each}
      </div>
    </nav>
  </div>
  <div class="border-t border-ink"></div>
  <div class="h-xs bg-primary"></div>
</header>

<style>
  @supports selector(:popover-open) {
    .mobile-menu {
      position: fixed;
      inset: 0 0 auto;
      margin: 0;
      width: 100%;
      max-width: none;
      max-height: 100dvh;
      overflow: auto;
      transition-behavior: allow-discrete;
      opacity: 0;
      translate: 0 -100%;
      transition:
        opacity var(--duration-sheet) var(--ease-sheet),
        translate var(--duration-sheet) var(--ease-sheet),
        display var(--duration-sheet) allow-discrete,
        overlay var(--duration-sheet) allow-discrete;
    }
    .mobile-menu:popover-open {
      opacity: 1;
      translate: 0 0;
    }
    .mobile-menu::backdrop {
      background: var(--color-overlay);
      opacity: 0;
      transition:
        opacity var(--duration-sheet) var(--ease-sheet),
        display var(--duration-sheet) allow-discrete,
        overlay var(--duration-sheet) allow-discrete;
    }
    .mobile-menu:popover-open::backdrop {
      opacity: 1;
    }
    @starting-style {
      .mobile-menu:popover-open {
        opacity: 0;
        translate: 0 -100%;
      }
      .mobile-menu:popover-open::backdrop {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mobile-menu {
        translate: none;
        transition:
          opacity var(--duration-state-change) ease-out,
          display var(--duration-state-change) allow-discrete,
          overlay var(--duration-state-change) allow-discrete;
      }
      .mobile-menu:popover-open {
        translate: none;
      }
      .mobile-menu::backdrop {
        transition-duration: var(--duration-state-change);
      }
      @starting-style {
        .mobile-menu:popover-open {
          translate: none;
        }
      }
    }
  }
  @supports not selector(:popover-open) {
    .header-inner {
      flex-wrap: wrap;
    }
    .menu-trigger,
    .menu-close {
      display: none;
    }
    .mobile-menu {
      width: 100%;
      flex-basis: 100%;
    }
  }
</style>
