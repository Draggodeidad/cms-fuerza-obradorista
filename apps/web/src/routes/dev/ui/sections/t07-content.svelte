<script lang="ts">
  import { contentDemoText as t } from '@fo/shared/ui-text/content';
  import demoImage from '../../../../../scripts/horizontal.png';
  import ArticleView from '$lib/content/article-view.svelte';
  import type { PublicPost } from '@fo/shared/schemas/public';
  const post: PublicPost = {
    slug: 'ejemplo',
    title: t.title,
    excerpt: '',
    cover: null,
    category: { name: t.category, slug: 'comunicado' },
    isFeatured: false,
    publishedAt: '2026-11-30T06:00:00.000Z',
    updatedAt: '2026-11-30T06:00:00.000Z',
    contentHtml: t.body.replace('/favicon.png', demoImage),
    seoTitle: null,
    seoDescription: null,
  };
</script>

<section aria-label={t.heading} class="bg-paper p-md">
  <h2 class="text-ui-section">{t.heading}</h2>
  <ArticleView {post} />
</section>
