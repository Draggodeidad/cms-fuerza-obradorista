<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- El enlace es una URL externa validada. */
  import type { Embed } from '@fo/shared/content/embeds';
  import { embedLabels } from './embed-labels';
  import { embedFacade } from '$lib/content/embed-facade';
  let { embed }: { embed: Embed } = $props();
</script>

<div class="editor-embed" use:embedFacade>
  <figure class="embed-facade">
    {#if embed.provider === 'youtube'}<img
        src={`https://i.ytimg.com/vi/${encodeURIComponent(embed.id)}/hqdefault.jpg`}
        width="480"
        height="360"
        alt=""
        loading="lazy"
        decoding="async"
      />{/if}
    <a href={embed.url} target="_blank" rel="noopener noreferrer nofollow">
      {embedLabels[embed.provider]}
    </a>
    <button type="button" data-provider={embed.provider} data-id={embed.id}>
      {embedLabels[embed.provider]}
    </button>
  </figure>
</div>
