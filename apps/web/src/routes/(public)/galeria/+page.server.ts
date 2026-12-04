import { error } from '@sveltejs/kit';
import { ZodError } from 'zod';
import { getReader } from '$lib/server/public-reader';
import { publicAlbumsText as t } from '@fo/shared/ui-text/public-albums';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const params = event.url.searchParams;
  const rawPage = params.get('pagina');
  if (
    (rawPage !== null && !/^[1-9]\d*$/.test(rawPage)) ||
    params.getAll('pagina').length > 1
  )
    error(404);
  try {
    const demoPages = import.meta.env.DEV && params.has('__t32_pages');
    const result = await getReader(event).listPublishedAlbums(
      !demoPages && rawPage !== null ? { page: rawPage } : {},
    );
    if (demoPages && result.items.length >= 4) {
      const items = [
        ...result.items,
        ...result.items
          .slice(0, 4)
          .map((album) => ({ ...album, slug: `${album.slug}-demo` })),
      ];
      result.page = Number(rawPage ?? 1);
      result.total = items.length;
      result.items = items.slice(
        (result.page - 1) * result.pageSize,
        result.page * result.pageSize,
      );
    }
    if (result.page > Math.max(1, Math.ceil(result.total / result.pageSize)))
      error(404);
    if (import.meta.env.DEV && params.has('__t32_empty')) {
      result.items = [];
      result.total = 0;
    }
    const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
    const urlFor = (page: number) => {
      const url = new URL('/galeria', event.url.origin);
      if (page > 1) url.searchParams.set('pagina', String(page));
      return url.href;
    };
    const canonical = urlFor(result.page);
    return {
      result,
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
