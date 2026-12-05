import { error, redirect } from '@sveltejs/kit';
import { ZodError } from 'zod';
import { getReader } from '$lib/server/public-reader';
import { articleMetadata } from '$lib/components/public/seo/metadata';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  let result;
  try {
    result = await getReader(event).getPostBySlug(event.params.slug);
  } catch (cause) {
    if (cause instanceof ZodError) error(404);
    throw cause;
  }
  if (!result) error(404);
  if (result.kind === 'redirect')
    redirect(301, `/notas/${encodeURIComponent(result.slug)}`);
  const { settings, canonical } = await event.parent();
  if (!settings) error(500);
  const { value: seo, jsonLd } = articleMetadata(
    result.post,
    settings,
    canonical,
  );
  return {
    ...result,
    related:
      import.meta.env.DEV && event.url.searchParams.has('__t31_no_related')
        ? []
        : result.related,
    seo,
    jsonLd,
    canonical,
  };
};
