import { describe, expect, it } from 'vitest';
import { metadata, serializeJsonLd } from './metadata';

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
});
