<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- CTA y enlaces de redes provienen del servicio. */
  import { resolve } from '$app/paths';
  import { formatDate } from '$lib/format';
  import ContentBody from '$lib/content/content-body.svelte';
  import CardNews from '$lib/components/public/cards/card-news.svelte';
  import CardAlbum from '$lib/components/public/cards/card-album.svelte';
  import ResponsiveImage from '$lib/components/public/media/responsive-image.svelte';
  import { publicHomeText as t } from '@fo/shared/ui-text/public-home';
  import { publicText } from '@fo/shared/ui-text/public';
  let { data } = $props();
  const home = $derived(data.home);
  const settings = $derived(home.settings);
  const recent = $derived(
    home.recentPosts.filter((post) => post.slug !== home.featuredPost?.slug),
  );
</script>

<svelte:head>
  <link
    rel="preload"
    href={/* Un import ?url provocó TypeError en SSR de dev tras el error simulado de T29 bajo concurrencia. En build ambos producen la misma URL con hash. */ Object.values(
      import.meta.glob<string>(
        '/src/lib/assets/fonts/alfa-slab-one-400.woff2',
        { eager: true, query: '?url', import: 'default' },
      ),
    )[0]}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

<main id="contenido">
  <section
    aria-labelledby="hero-title"
    class="relative overflow-hidden bg-surface-sunken"
  >
    {#if settings.heroMedia}
      <div class="absolute inset-0">
        <ResponsiveImage media={settings.heroMedia} priority sizes="100vw" />
      </div>
      <div class="absolute inset-0 bg-ink/55"></div>
      <div class="absolute inset-0 bg-linear-to-r from-ink/80 to-ink/60"></div>
    {/if}
    <div
      class:relative={!!settings.heroMedia}
      class:text-on-primary={!!settings.heroMedia}
      class="mx-auto max-w-page-max px-gutter py-4xl md:py-4xl"
    >
      <h1
        id="hero-title"
        class="max-w-reading-max break-words text-display-lg md:text-display-xl"
      >
        {settings.heroTitle}
      </h1>
      {#if settings.heroSubtitle}<p
          class="mt-lg max-w-reading-max text-body-lg"
        >
          {settings.heroSubtitle}
        </p>{/if}
      {#if settings.heroCtaLabel && settings.heroCtaUrl}
        <a
          class="mt-xl inline-flex min-h-touch-target items-center rounded-md bg-primary px-lg py-sm text-label-md text-on-primary hover:bg-primary-deep"
          href={settings.heroCtaUrl}
          rel={settings.heroCtaUrl.startsWith('/') ? undefined : 'noopener'}
        >
          {settings.heroCtaLabel}
        </a>
      {/if}
    </div>
  </section>
  <div class="mx-auto max-w-page-max px-gutter">
    {#if home.featuredPost}
      <section
        aria-labelledby="featured-title"
        class="border-b border-rule py-2xl"
      >
        <h2
          id="featured-title"
          class="mb-lg text-kicker uppercase text-primary"
        >
          {t.featured}
        </h2>
        <article class="grid gap-lg md:grid-cols-2 md:gap-xl">
          {#if home.featuredPost.cover}<div
              class="aspect-video overflow-hidden"
            >
              <ResponsiveImage
                media={home.featuredPost.cover}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>{/if}
          <div>
            <p class="text-kicker uppercase text-primary">
              {home.featuredPost.category.name}
            </p>
            <h3 class="mt-sm text-headline-lg">
              <a
                class="inline-flex min-h-touch-target items-center break-words hover:underline"
                href={resolve('/(public)/[...path]', {
                  path: `notas/${home.featuredPost.slug}`,
                })}
              >
                {home.featuredPost.title}
              </a>
            </h3>
            <p class="mt-md text-body-md">{home.featuredPost.excerpt}</p>
            <time
              class="mt-md block text-body-sm text-muted"
              datetime={home.featuredPost.publishedAt}
            >
              {formatDate(home.featuredPost.publishedAt)}
            </time>
          </div>
        </article>
      </section>
    {/if}
    {#if recent.length}
      <section
        aria-labelledby="recent-title"
        class="border-b border-rule py-2xl"
      >
        <h2 id="recent-title" class="text-headline-lg">{t.recent}</h2>
        <div class="mt-lg grid gap-xl md:grid-cols-6">
          {#each recent as post, index (post.slug)}
            <div
              class="min-w-0 {recent.length === 5 && index < 2
                ? 'md:col-span-3'
                : 'md:col-span-2'}"
            >
              <CardNews {post} />
            </div>
          {/each}
        </div>
        <a
          class="mt-lg inline-flex min-h-touch-target items-center text-label-md text-primary underline"
          href={resolve('/(public)/[...path]', { path: 'notas' })}
        >
          {t.allNotes}
        </a>
      </section>
    {/if}
    {#if settings.aboutContentHtml}
      <section
        id="quienes-somos"
        aria-labelledby="about-title"
        class="border-b border-rule py-2xl"
      >
        <h2 id="about-title" class="text-headline-lg">{settings.aboutTitle}</h2>
        <div class="mt-lg grid gap-xl md:grid-cols-2">
          <ContentBody html={settings.aboutContentHtml} />
          {#if settings.aboutMedia}<div class="aspect-video overflow-hidden">
              <ResponsiveImage
                media={settings.aboutMedia}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            </div>{/if}
        </div>
      </section>
    {/if}
    {#if home.latestAlbums.length}
      <section
        aria-labelledby="gallery-title"
        class="border-b border-rule py-2xl"
      >
        <h2 id="gallery-title" class="text-headline-lg">{t.gallery}</h2>
        <div class="mt-lg grid gap-xl md:grid-cols-3">
          {#each home.latestAlbums as album (album.slug)}<CardAlbum
              {album}
            />{/each}
        </div>
        <a
          class="mt-lg inline-flex min-h-touch-target items-center text-label-md text-primary underline"
          href={resolve('/(public)/[...path]', { path: 'galeria' })}
        >
          {t.allAlbums}
        </a>
      </section>
    {/if}
    {#if home.socialLinks.length}
      <section
        aria-labelledby="social-title"
        class="border-b border-rule py-2xl"
      >
        <h2 id="social-title" class="text-headline-lg">{t.social}</h2>
        <div class="mt-lg flex flex-wrap gap-md">
          {#each home.socialLinks as social (social.id)}<a
              class="inline-flex min-h-touch-target min-w-0 max-w-full items-center rounded-md border border-rule px-md text-label-md text-primary underline"
              href={social.url}
              rel="noopener"
            >
              <span class="break-all">
                {social.label ||
                  publicText.socialNames[social.platform]}{social.handle
                  ? t.socialSeparator + social.handle
                  : ''}
              </span>
            </a>{/each}
        </div>
      </section>
    {/if}
    {#if settings.contactEmail || settings.contactPhone || settings.contactAddress || settings.contactMapUrl}
      <section id="contacto" aria-labelledby="contact-title" class="py-2xl">
        <h2 id="contact-title" class="text-headline-lg">{t.contact}</h2>
        {#if settings.contactAddress}<p class="mt-md text-body-md">
            {settings.contactAddress}
          </p>{/if}
        <div class="mt-lg flex flex-wrap gap-md">
          {#if settings.contactEmail}<a
              class="inline-flex min-h-touch-target max-w-full items-center break-all rounded-md border border-rule px-md text-label-md text-primary underline"
              href={`mailto:${settings.contactEmail}`}
            >
              {settings.contactEmail}
            </a>{/if}
          {#if settings.contactPhone}<a
              class="inline-flex min-h-touch-target items-center rounded-md border border-rule px-md text-label-md text-primary underline"
              href={`tel:${settings.contactPhone}`}
            >
              {settings.contactPhone}
            </a>{/if}
          {#if settings.contactMapUrl}<a
              class="inline-flex min-h-touch-target items-center rounded-md border border-rule px-md text-label-md text-primary underline"
              href={settings.contactMapUrl}
              rel="noopener"
            >
              {t.map}
            </a>{/if}
        </div>
      </section>
    {/if}
  </div>
</main>
