<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import font from '$lib/assets/fonts/libre-franklin-variable.woff2?url';
  import displayFont from '$lib/assets/fonts/alfa-slab-one-400.woff2?url';
  let { children } = $props();
</script>

<svelte:head>
  {#if page.url.pathname === '/'}
    <link
      rel="preload"
      href={displayFont}
      as="font"
      type="font/woff2"
      crossorigin="anonymous"
    />
  {/if}
  <link
    rel="preload"
    href={font}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

{@render children()}
