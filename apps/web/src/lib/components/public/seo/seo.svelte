<script lang="ts">
  import { metadata, serializeJsonLd, type MetadataInput } from './metadata';
  let { value, jsonLd }: { value: MetadataInput; jsonLd?: unknown } = $props();
  const meta = $derived(metadata(value));
  const json = $derived(jsonLd === undefined ? null : serializeJsonLd(jsonLd));
</script>

<svelte:head>
  <title>{meta.title}</title>
  <meta name="description" content={meta.description} />
  <link rel="canonical" href={meta.canonical} />
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta property="og:type" content={meta.type} />
  <meta property="og:url" content={meta.canonical} />
  <meta property="og:site_name" content={meta.siteName} />
  {#if meta.image}
    <meta property="og:image" content={meta.image} />
    {#if meta.imageWidth}<meta
        property="og:image:width"
        content={String(meta.imageWidth)}
      />{/if}
    {#if meta.imageHeight}<meta
        property="og:image:height"
        content={String(meta.imageHeight)}
      />{/if}
    {#if meta.imageAlt}<meta
        property="og:image:alt"
        content={meta.imageAlt}
      />{/if}
  {/if}
  <meta name="twitter:card" content={meta.twitterCard} />
  <meta name="twitter:title" content={meta.title} />
  <meta name="twitter:description" content={meta.description} />
  {#if meta.image}<meta name="twitter:image" content={meta.image} />{/if}
  {#if json}<svelte:element this={'script'} type="application/ld+json">
      {json}
    </svelte:element>{/if}
</svelte:head>
