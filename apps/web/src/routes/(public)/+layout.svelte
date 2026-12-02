<script lang="ts">
  import Header from '$lib/components/public/layout/header.svelte';
  import Footer from '$lib/components/public/layout/footer.svelte';
  let { data, children } = $props();
</script>

<svelte:head>
  {#if data.settings}
    <title>{data.settings.defaultSeoTitle}</title>
    <meta name="description" content={data.settings.defaultSeoDescription} />
    <link rel="canonical" href={data.canonical} />
    <meta property="og:title" content={data.settings.defaultSeoTitle} />
    <meta
      property="og:description"
      content={data.settings.defaultSeoDescription}
    />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={data.canonical} />
    <meta property="og:site_name" content={data.settings.siteName} />
    {#if data.settings.defaultOgMedia}<meta
        property="og:image"
        content={data.settings.defaultOgMedia.url}
      />{/if}
    <meta
      name="twitter:card"
      content={data.settings.defaultOgMedia ? 'summary_large_image' : 'summary'}
    />
    <meta name="twitter:title" content={data.settings.defaultSeoTitle} />
    <meta
      name="twitter:description"
      content={data.settings.defaultSeoDescription}
    />
    {#if data.settings.defaultOgMedia}<meta
        name="twitter:image"
        content={data.settings.defaultOgMedia.url}
      />{/if}
  {/if}
</svelte:head>
{#if data.settings}
  <div class="flex min-h-screen flex-col bg-paper text-ink">
    <Header />
    <div class="flex-1">{@render children()}</div>
    <Footer settings={data.settings} socialLinks={data.socialLinks} />
  </div>
{:else}
  {@render children()}
{/if}
