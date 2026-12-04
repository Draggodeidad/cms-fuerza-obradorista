<script lang="ts">
  import { publicPostText as t } from '@fo/shared/ui-text/public-post';
  let { url, title }: { url: string; title: string } = $props();
</script>

<section
  aria-labelledby="share-heading"
  data-post-share
  data-url={url}
  data-title={title}
  class="mx-auto mt-xl max-w-reading-max border-y border-rule py-lg"
>
  <h2 id="share-heading" class="text-headline-sm">{t.share}</h2>
  <div class="mt-sm flex flex-wrap gap-sm">
    <a
      href={`https://wa.me/?text=${encodeURIComponent(url)}`}
      target="_blank"
      rel="noopener"
      class="share-link"
    >
      {t.whatsapp}
    </a>
    <a
      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
      target="_blank"
      rel="noopener"
      class="share-link"
    >
      {t.facebook}
    </a>
    <a
      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`}
      target="_blank"
      rel="noopener"
      class="share-link"
    >
      {t.x}
    </a>
    <button type="button" hidden data-copy class="share-link">{t.copy}</button>
    <button type="button" hidden data-share class="share-link md:hidden">
      {t.native}
    </button>
  </div>
  <p role="status" class="text-body-sm text-muted"></p>
</section>

<style>
  .share-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--spacing-touch-target);
    padding-inline: var(--spacing-md);
    border: 1px solid var(--color-rule);
    border-radius: var(--radius-md);
    color: var(--color-primary);
    text-decoration: underline;
  }
  .share-link[hidden] {
    display: none;
  }
  .share-link:focus-visible {
    outline: var(--spacing-xs) solid var(--color-focus);
    outline-offset: var(--spacing-xs);
  }
</style>
