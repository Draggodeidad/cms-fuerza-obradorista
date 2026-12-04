import { error } from '@sveltejs/kit';
import { ZodError } from 'zod';
import { getReader } from '$lib/server/public-reader';
import { publicPostsText as t } from '@fo/shared/ui-text/public-posts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const params = event.url.searchParams;
  const rawPage = params.get('pagina');
  const category = params.get('categoria');
  if (
    (rawPage !== null && !/^[1-9]\d*$/.test(rawPage)) ||
    params.getAll('pagina').length > 1 ||
    params.getAll('categoria').length > 1
  )
    error(404);
  const reader = getReader(event);
  try {
    const [categories, result] = await Promise.all([
      reader.listCategories(),
      reader.listPublishedPosts({
        ...(rawPage !== null ? { page: rawPage } : {}),
        ...(category !== null ? { categorySlug: category } : {}),
      }),
    ]);
    if (category !== null && !categories.some((item) => item.slug === category))
      error(404);
    if (result.page > Math.max(1, Math.ceil(result.total / result.pageSize)))
      error(404);
    if (import.meta.env.DEV && params.has('__t30_empty')) {
      result.items = [];
      result.total = 0;
    }
    const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
    const urlFor = (page: number) => {
      const url = new URL('/notas', event.url.origin);
      if (category) url.searchParams.set('categoria', category);
      if (page > 1) url.searchParams.set('pagina', String(page));
      return url.href;
    };
    const canonical = urlFor(result.page);
    return {
      categories,
      result,
      category,
      totalPages,
      canonical,
      previous: result.page > 1 ? urlFor(result.page - 1) : null,
      next: result.page < totalPages ? urlFor(result.page + 1) : null,
      seo: { title: t.title, description: t.description, canonical },
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: t.title,
        description: t.description,
        url: canonical,
      },
    };
  } catch (cause) {
    if (cause instanceof ZodError) error(404);
    throw cause;
  }
};
