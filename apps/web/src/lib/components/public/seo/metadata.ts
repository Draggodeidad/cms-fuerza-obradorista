import type { PublicPost, PublicSiteSettings } from '@fo/shared/schemas/public';

/** Serialize JSON-LD safely for inclusion in an HTML script element. */
export function serializeJsonLd(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) throw new TypeError('JSON-LD inválido');
  return json.replace(/[<>&\u2028\u2029]/g, (character) => {
    const escapes: Record<string, string> = {
      '<': '\\u003c',
      '>': '\\u003e',
      '&': '\\u0026',
      '\u2028': '\\u2028',
      '\u2029': '\\u2029',
    };
    return escapes[character]!;
  });
}

export interface MetadataInput {
  title: string;
  description: string;
  canonical: string;
  siteName: string;
  image?: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  imageAlt?: string | null;
  type?: 'website' | 'article';
}

export function metadata(input: MetadataInput) {
  return {
    ...input,
    type: input.type ?? 'website',
    twitterCard: input.image ? 'summary_large_image' : 'summary',
  };
}

/** Defaults and article data share one full-size, uncropped media source. */
export function articleMetadata(
  post: PublicPost,
  settings: PublicSiteSettings,
  canonical: string,
) {
  const image = post.cover ?? settings.defaultOgMedia;
  const value: MetadataInput = {
    title: post.seoTitle || post.title || settings.defaultSeoTitle,
    description:
      post.seoDescription || post.excerpt || settings.defaultSeoDescription,
    canonical,
    siteName: settings.siteName,
    image: image?.url ?? null,
    imageWidth: image?.width ?? null,
    imageHeight: image?.height ?? null,
    imageAlt: image?.altText ?? null,
    type: 'article',
  };
  const organization = { '@type': 'Organization', name: settings.siteName };
  return {
    value,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: post.title,
      description: value.description,
      url: canonical,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: organization,
      publisher: organization,
      ...(image ? { image: image.url } : {}),
    },
  };
}
