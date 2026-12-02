<script lang="ts">
  import type { PublicPostSummary } from '@fo/shared/schemas/public';
  import { formatDate } from '$lib/format';
  import ResponsiveImage from '../media/responsive-image.svelte';
  let { post }: { post: PublicPostSummary } = $props();
</script>

<article class="min-w-0 border-b border-rule pb-lg">
  {#if post.cover}<a
      href={`/notas/${post.slug}`}
      tabindex="-1"
      aria-hidden="true"
      class="block aspect-video overflow-hidden"
    >
      <ResponsiveImage
        media={post.cover}
        sizes="(min-width: 768px) 33vw, 100vw"
      />
    </a>{/if}
  <p class="mt-md font-bold uppercase text-primary">{post.category.name}</p>
  <h2 class="mt-sm text-headline-sm">
    <a class="break-words hover:underline" href={`/notas/${post.slug}`}>
      {post.title}
    </a>
  </h2>
  <time class="mt-sm block text-body-sm text-muted" datetime={post.publishedAt}>
    {formatDate(post.publishedAt)}
  </time>
</article>
