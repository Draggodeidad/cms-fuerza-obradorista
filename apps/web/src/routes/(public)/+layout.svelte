<script lang="ts">
  import { page } from '$app/state';
  import type { MetadataInput } from '$lib/components/public/seo/metadata';
  import Seo from '$lib/components/public/seo/seo.svelte';
  import Header from '$lib/components/public/layout/header.svelte';
  import Footer from '$lib/components/public/layout/footer.svelte';
  let { data, children } = $props();
  const override = $derived(
    page.data.seo as Partial<MetadataInput> | undefined,
  );
  const jsonLd = $derived(page.data.jsonLd as unknown);
</script>

{#if data.settings}
  <Seo
    value={{
      title: data.settings.defaultSeoTitle,
      description: data.settings.defaultSeoDescription,
      canonical: data.canonical,
      siteName: data.settings.siteName,
      image: data.settings.defaultOgMedia?.url ?? null,
      imageWidth: data.settings.defaultOgMedia?.width ?? null,
      imageHeight: data.settings.defaultOgMedia?.height ?? null,
      imageAlt: data.settings.defaultOgMedia?.altText ?? null,
      ...override,
    }}
    {jsonLd}
  />
{/if}
{#if data.settings}
  <div class="flex min-h-screen flex-col bg-paper text-ink">
    <Header />
    <div class="flex flex-1 flex-col">{@render children()}</div>
    <Footer settings={data.settings} socialLinks={data.socialLinks} />
  </div>
{:else}
  {@render children()}
{/if}
