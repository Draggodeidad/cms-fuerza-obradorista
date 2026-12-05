<script lang="ts">
  import '../app.css';
  let { children } = $props();
</script>

<svelte:head>
  <link
    rel="preload"
    href={/* El TypeError de SSR en dev se debió a la ausencia de $app/tsconfig antes de svelte-kit sync (T60); no al import ?url. */ Object.values(
      import.meta.glob<string>(
        '/src/lib/assets/fonts/libre-franklin-variable.woff2',
        { eager: true, query: '?url', import: 'default' },
      ),
    )[0]}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

{@render children()}
