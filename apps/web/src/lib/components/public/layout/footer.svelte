<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- Las URL dinámicas usan resolve o son externas. */
  import { resolve } from '$app/paths';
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
    class="mx-auto flex max-w-page-max flex-col gap-lg px-gutter py-2xl md:flex-row md:justify-between"
  >
    <div>
      <p class="text-headline-md">{settings.siteName}</p>
      <p class="mt-sm">{settings.tagline}</p>
    </div>
    <div class="flex flex-col gap-sm">
      {#each socialLinks as social (social.id)}<a
          class="inline-flex min-h-touch-target items-center underline"
          href={social.url}
        >
          {social.label || social.handle || social.platform}
        </a>{/each}
      {#if settings.contactEmail}<a
          class="inline-flex min-h-touch-target items-center underline"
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
      <a
        class="inline-flex min-h-touch-target items-center underline"
        href={resolve('/(public)/[...path]', { path: 'aviso-de-privacidad' })}
      >
        {t.privacy}
      </a>
    </div>
  </div>
</footer>
