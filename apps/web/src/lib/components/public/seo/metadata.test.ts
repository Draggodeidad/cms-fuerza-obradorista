import { describe, expect, it } from 'vitest';
import { articleMetadata, metadata, serializeJsonLd } from './metadata';
import type { PublicPost, PublicSiteSettings } from '@fo/shared/schemas/public';

describe('metadatos públicos', () => {
  it('escapa caracteres peligrosos y conserva el contenido JSON-LD', () => {
    const title = '</script><script>&\u2028\u2029';
    const result = serializeJsonLd({ headline: title });
    expect(result).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(result)).toEqual({ headline: title });
  });

  it('elige tarjeta según la imagen completa', () => {
    const base = {
      title: 'Título',
      description: 'Descripción',
      canonical: 'https://example.org/',
      siteName: 'Sitio',
    };
    expect(metadata(base).twitterCard).toBe('summary');
    expect(
      metadata({ ...base, image: 'https://example.org/full.webp' }),
    ).toMatchObject({
      image: 'https://example.org/full.webp',
      twitterCard: 'summary_large_image',
    });
  });
  it('aplica precedencias y conserva dimensiones de la portada completa', () => {
    const cover = {
      id: '1',
      url: 'https://example.org/full.webp',
      thumbUrl: 'https://example.org/thumb.webp',
      width: 1920,
      height: 1080,
      altText: 'Foto',
      credit: null,
    };
    const post: PublicPost = {
      slug: 'nota',
      title: 'Título',
      excerpt: 'Resumen',
      cover,
      category: { slug: 'noticias', name: 'Noticias' },
      isFeatured: false,
      publishedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      contentHtml: '',
      seoTitle: null,
      seoDescription: null,
    };
    const settings = {
      siteName: 'Organización',
      defaultSeoTitle: 'Predeterminado',
      defaultSeoDescription: 'Descripción',
      defaultOgMedia: null,
    } as PublicSiteSettings;
    const result = articleMetadata(
      post,
      settings,
      'https://example.org/notas/nota',
    );
    expect(result.value).toMatchObject({
      title: 'Título',
      description: 'Resumen',
      image: cover.url,
      imageWidth: 1920,
      imageHeight: 1080,
    });
    expect(result.jsonLd).toMatchObject({
      author: { name: 'Organización' },
      publisher: { name: 'Organización' },
      image: cover.url,
    });
    expect(
      articleMetadata(
        {
          ...post,
          seoTitle: 'SEO',
          seoDescription: 'Descripción SEO',
          cover: null,
        },
        { ...settings, defaultOgMedia: cover },
        result.value.canonical,
      ).value,
    ).toMatchObject({
      title: 'SEO',
      description: 'Descripción SEO',
      image: cover.url,
    });
  });
});
