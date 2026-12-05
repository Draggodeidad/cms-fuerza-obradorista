<script lang="ts">
  import ContentBody from '$lib/content/content-body.svelte';
  import { formatDate } from '$lib/format';
  import { publicPrivacyText as t } from '@fo/shared/ui-text/public-privacy';
  let { data } = $props();
</script>

<main id="contenido" class="w-full px-gutter py-2xl">
  <div class="mx-auto max-w-reading-max">
    <h1 class="text-display-lg md:text-display-xl">{t.title}</h1>
    {#if data.notice.contentHtml}
      <p class="mt-lg text-body-sm text-muted">
        {t.updated}
        <time datetime={data.notice.updatedAt}>
          {formatDate(data.notice.updatedAt)}
        </time>
      </p>
      <ContentBody html={data.notice.contentHtml} />
    {:else}
      <p class="mt-xl text-body-md">{t.empty}</p>
    {/if}
  </div>
</main>
