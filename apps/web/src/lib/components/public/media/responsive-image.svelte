<script lang="ts">
  import { mediaSrcset } from '$lib/media';
  import type { PublicMedia } from '@fo/shared/schemas/public';
  let {
    media,
    priority = false,
    sizes = '100vw',
  }: { media: PublicMedia; priority?: boolean; sizes?: string } = $props();
</script>

<img
  src={media.url}
  srcset={mediaSrcset(media.thumbUrl, media.url)}
  {sizes}
  width={media.width}
  height={media.height}
  alt={media.altText}
  loading={priority ? 'eager' : 'lazy'}
  fetchpriority={priority ? 'high' : 'auto'}
  class="h-full w-full object-cover"
/>
