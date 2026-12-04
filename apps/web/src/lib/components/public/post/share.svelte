<script lang="ts">
  import { onMount } from 'svelte';
  import { publicPostText as t } from '@fo/shared/ui-text/public-post';
  let { url, title }: { url: string; title: string } = $props();
  let canShare = $state(false);
  let ready = $state(false);
  let status = $state('');
  onMount(() => {
    canShare = typeof navigator.share === 'function';
    ready = true;
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      status = t.copied;
    } catch {
      status = t.copyError;
    }
  }
  async function share() {
    try {
      await navigator.share({ title, url });
    } catch {
      /* Cancelar es una acción válida. */
    }
  }
</script>

<section
  aria-labelledby="share-heading"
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
    <button type="button" onclick={copy} disabled={!ready} class="share-link">
      {t.copy}
    </button>
    {#if canShare}<button
        type="button"
        onclick={share}
        class="share-link md:hidden"
      >
        {t.native}
      </button>{/if}
  </div>
  <p role="status" class="text-body-sm text-muted">{status}</p>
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
  .share-link:focus-visible {
    outline: var(--spacing-xs) solid var(--color-focus);
    outline-offset: var(--spacing-xs);
  }
</style>
