<script lang="ts">
  import Image from '@lucide/svelte/icons/image';
  import { resolve } from '$app/paths';
  import type { PublicPostSummary } from '@fo/shared/schemas/public';
  import { formatDate } from '$lib/format';
  import ResponsiveImage from '../media/responsive-image.svelte';
  let { post }: { post: PublicPostSummary } = $props();
</script>

<article class="min-w-0 border-b border-rule pb-lg">
  {#if post.cover}<a
      href={resolve('/(public)/[...path]', { path: `notas/${post.slug}` })}
      tabindex="-1"
      aria-hidden="true"
      class="block aspect-video overflow-hidden"
    >
      <ResponsiveImage
        media={post.cover}
        sizes="(min-width: 768px) 33vw, 100vw"
      />
    </a>{:else}<div
      aria-hidden="true"
      class="flex aspect-video items-center justify-center bg-surface-sunken text-muted"
    >
      <Image />
    </div>{/if}
  <p class="mt-md font-bold uppercase text-primary">{post.category.name}</p>
  <h2 class="mt-sm text-headline-sm">
    <a
      class="inline-flex min-h-touch-target items-center break-words hover:underline"
      href={resolve('/(public)/[...path]', { path: `notas/${post.slug}` })}
    >
      <span class="line-clamp-3">{post.title}</span>
    </a>
  </h2>
  <time class="mt-sm block text-body-sm text-muted" datetime={post.publishedAt}>
    {formatDate(post.publishedAt)}
  </time>
</article>
