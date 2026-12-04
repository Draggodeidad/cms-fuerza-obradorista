import { formatEventDate } from '$lib/format';
import { getReader } from '$lib/server/public-reader';
import { error } from '@sveltejs/kit';
import { ZodError } from 'zod';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  let album;
  try {
    album = await getReader(event).getAlbumBySlug(event.params.slug);
  } catch (cause) {
    if (cause instanceof ZodError) error(404);
    throw cause;
  }
  if (!album) error(404);
  const { settings } = await event.parent();
  const canonical = new URL(event.url.pathname, event.url.origin).href;
  const image = album.cover ?? settings?.defaultOgMedia;
  const description =
    album.description || settings?.defaultSeoDescription || '';
  return {
    album,
    eventDateLabel: album.eventDate ? formatEventDate(album.eventDate) : null,
    seo: {
      title: album.title,
      description,
      canonical,
      image: image?.url ?? null,
      imageWidth: image?.width ?? null,
      imageHeight: image?.height ?? null,
      imageAlt: image?.altText ?? null,
    },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      name: album.title,
      description,
      url: canonical,
      ...(image ? { image: image.url } : {}),
    },
  };
};

export const csr = true;
