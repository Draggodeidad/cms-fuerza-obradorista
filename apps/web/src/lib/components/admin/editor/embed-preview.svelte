<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- El enlace es una URL externa validada. */
  import type { Embed } from '@fo/shared/content/embeds';
  import { contentText } from '@fo/shared/ui-text/content';
  import { embedFacade } from '$lib/content/embed-facade';
  let { embed }: { embed: Embed } = $props();
</script>

<div class="editor-embed" use:embedFacade>
  <figure class="embed-facade">
    <a href={embed.url} target="_blank" rel="noopener noreferrer nofollow">
      {contentText.original}
    </a>
    <button type="button" data-provider={embed.provider} data-id={embed.id}>
      {contentText.original}
    </button>
  </figure>
</div>
