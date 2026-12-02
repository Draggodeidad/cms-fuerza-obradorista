<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL dinámicas usan resolve o son externas. */
  import { resolve } from '$app/paths';
  import Globe from '@lucide/svelte/icons/globe';
  import type {
    PublicSiteSettings,
    PublicSocialLink,
  } from '@fo/shared/schemas/public';
  import { publicText as t } from '@fo/shared/ui-text/public';
  let {
    settings,
    socialLinks,
  }: { settings: PublicSiteSettings; socialLinks: PublicSocialLink[] } =
    $props();
</script>

<footer class="bg-primary-deep text-on-primary">
  <div
    class="mx-auto grid max-w-page-max gap-lg px-gutter py-xl md:grid-cols-3 md:gap-xl md:py-2xl"
  >
    <div>
      <p class="text-headline-md">{settings.siteName}</p>
      <p class="mt-sm text-body-sm">{settings.tagline}</p>
    </div>
    {#if socialLinks.length}
      <section aria-labelledby="footer-social">
        <h2 id="footer-social" class="text-label-md">{t.socialHeading}</h2>
        <div class="mt-sm flex flex-wrap gap-x-md">
          {#each socialLinks as social (social.id)}
            <a
              class="inline-flex min-h-touch-target min-w-touch-target items-center justify-center gap-xs underline"
              href={social.url}
            >
              {#if social.platform === 'website'}<Globe
                  aria-hidden="true"
                  class="size-md"
                />{/if}{t.socialNames[social.platform]}
            </a>
          {/each}
        </div>
      </section>
    {/if}
    <div class="flex flex-col gap-md">
      {#if settings.contactEmail || settings.contactPhone || settings.contactAddress}
        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact" class="text-label-md">{t.contactHeading}</h2>
          <div class="mt-sm flex flex-col items-start">
            {#if settings.contactEmail}<a
                class="inline-flex min-h-touch-target items-center break-all underline"
                href={`mailto:${settings.contactEmail}`}
              >
                {settings.contactEmail}
              </a>{/if}
            {#if settings.contactPhone}<a
                class="inline-flex min-h-touch-target items-center underline"
                href={`tel:${settings.contactPhone}`}
              >
                {settings.contactPhone}
              </a>{/if}
            {#if settings.contactAddress}<p>{settings.contactAddress}</p>{/if}
          </div>
        </section>
      {/if}
      <section aria-labelledby="footer-information">
        <h2 id="footer-information" class="text-label-md">
          {t.informationHeading}
        </h2>
        <a
          class="inline-flex min-h-touch-target items-center underline"
          href={resolve('/(public)/[...path]', { path: 'aviso-de-privacidad' })}
        >
          {t.privacy}
        </a>
      </section>
    </div>
  </div>
</footer>
