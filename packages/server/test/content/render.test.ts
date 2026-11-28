import { describe, expect, it, vi } from 'vitest';
import { parseEmbedUrl } from '@fo/shared/content/embeds';
import type { MediaItem } from '@fo/shared/dto';
import { renderContent } from '../../src/content/render';

const mediaId = '019ab4d5-1234-7000-8000-000000000001';
const media: MediaItem = {
  id: mediaId,
  r2Key: 'media/photo.webp',
  thumbR2Key: 'media/photo_thumb.webp',
  url: '/media/photo.webp',
  thumbUrl: '/media/photo_thumb.webp',
  width: 1920,
  height: 1080,
  altText: 'Personas reunidas',
  originalName: null,
  mimeType: 'image/webp',
  sizeBytes: 1024,
  credit: null,
  uploadedBy: null,
  createdAt: '1970-01-01T00:00:00.000Z',
  updatedAt: '1970-01-01T00:00:00.000Z',
};
const options = { resolveMedia: () => media };
const doc = (...content: unknown[]) => ({ type: 'doc', content });
const paragraph = (text: string) => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});
const image = () => ({ type: 'image', attrs: { mediaId } });

// These tests execute in the configured Workers pool, without DOM globals.
describe('content render in Workers', () => {
  it('renderiza todos los formatos estructurales permitidos', async () => {
    expect(
      await renderContent(
        doc(
          { type: 'paragraph' },
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: 'Título' }],
          },
          { type: 'heading', attrs: { level: 3 } },
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  paragraph('Uno'),
                  {
                    type: 'orderedList',
                    content: [
                      { type: 'listItem', content: [paragraph('Dos')] },
                    ],
                  },
                ],
              },
            ],
          },
          { type: 'blockquote', content: [paragraph('Cita')] },
          { type: 'horizontalRule' },
        ),
        options,
      ),
    ).toBe(
      '<p></p><h2>Título</h2><h3></h3><ul><li><p>Uno</p><ol><li><p>Dos</p></li></ol></li></ul><blockquote><p>Cita</p></blockquote><hr>',
    );
  });

  it('escapa todo texto y renderiza marcas y saltos', async () => {
    const html = await renderContent(
      doc({
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: '<script>"&\'</script>',
            marks: [
              { type: 'bold' },
              { type: 'italic' },
              { type: 'underline' },
            ],
          },
          { type: 'hardBreak' },
        ],
      }),
      options,
    );
    expect(html).toBe(
      '<p><u><em><strong>&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;</strong></em></u><br></p>',
    );
    expect(html).not.toContain('<script>');
  });

  it('escapa atributos de enlaces y usa rel seguro', async () => {
    const html = await renderContent(
      doc({
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Abrir',
            marks: [
              {
                type: 'link',
                attrs: { href: 'https://example.test/?q="a"&b=1' },
              },
            ],
          },
          {
            type: 'text',
            text: 'Correo',
            marks: [
              { type: 'link', attrs: { href: 'mailto:correo@example.test' } },
            ],
          },
        ],
      }),
      options,
    );
    expect(html).toContain(
      'href="https://example.test/?q=&quot;a&quot;&amp;b=1" target="_blank" rel="noopener noreferrer nofollow"',
    );
    expect(html).toContain(
      'href="mailto:correo@example.test" rel="noopener noreferrer nofollow"',
    );
  });

  it('resuelve imágenes una vez por ID y genera dimensiones, alt y srcset con pie escapado', async () => {
    const resolveMedia = vi.fn(async () => ({
      ...media,
      altText: '<img " &\'>',
      url: '/media/image.webp?x="1"&b=2',
    }));
    const html = await renderContent(
      doc(
        { type: 'image', attrs: { mediaId, caption: '<script>"&\'</script>' } },
        image(),
      ),
      { resolveMedia },
    );
    expect(resolveMedia).toHaveBeenCalledExactlyOnceWith(mediaId);
    expect(html).toContain(
      'width="1920" height="1080" alt="&lt;img &quot; &amp;&#39;&gt;"',
    );
    expect(html).toContain('src="/media/image.webp?x=&quot;1&quot;&amp;b=2"');
    expect(html).toContain(
      'srcset="/media/photo_thumb.webp 400w, /media/image.webp?x=&quot;1&quot;&amp;b=2 1920w"',
    );
    expect(html).toContain(
      '<figcaption>&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;</figcaption>',
    );
    expect(html.match(/<figcaption>/g)).toHaveLength(1);
    expect(html).not.toMatch(/<script|<iframe/);
  });

  it('acepta URLs absolutas de medios y protege comas en srcset', async () => {
    const html = await renderContent(doc(image()), {
      resolveMedia: () => ({
        ...media,
        url: 'https://cdn.example.test/a,b.webp',
      }),
    });
    expect(html).toContain('src="https://cdn.example.test/a%2Cb.webp"');
    expect(html).toContain('https://cdn.example.test/a%2Cb.webp 1920w');
  });

  it.each([
    ['youtube', 'https://youtu.be/dQw4w9WgXcQ'],
    ['x', 'https://x.com/usuario/status/123'],
    ['facebook', 'https://facebook.com/usuario/posts/123'],
    ['instagram', 'https://instagram.com/p/ABC123/'],
    ['tiktok', 'https://tiktok.com/@usuario/video/123'],
  ])(
    'emite fachada de %s con enlace original sin script ni iframe',
    async (provider, url) => {
      const attrs = parseEmbedUrl(url);
      const html = await renderContent(doc({ type: 'embed', attrs }), options);
      expect(html).toContain(
        `<a href="${url}" target="_blank" rel="noopener noreferrer nofollow">`,
      );
      expect(html).toContain(
        `<button type="button" data-provider="${provider}" data-id="${attrs.id}">`,
      );
      expect(html).not.toMatch(/<script\b|<iframe\b|onload=|onclick=/i);
      if (provider === 'youtube')
        expect(html).toContain(
          'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
        );
      else expect(html).not.toContain('<img');
    },
  );

  it('escapa la URL original del embed', async () => {
    const attrs = parseEmbedUrl('https://youtu.be/dQw4w9WgXcQ?q="a"&t=1');
    expect(
      await renderContent(doc({ type: 'embed', attrs }), options),
    ).toContain('href="https://youtu.be/dQw4w9WgXcQ?q=&quot;a&quot;&amp;t=1"');
  });

  it.each([
    '<p>HTML</p>',
    doc({ type: 'script' }),
    doc({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'X',
          marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
        },
      ],
    }),
    doc({ type: 'image', attrs: { mediaId, onerror: 'alert(1)' } }),
    doc({
      type: 'embed',
      attrs: {
        provider: 'youtube',
        id: '123',
        url: 'https://youtu.be/dQw4w9WgXcQ',
      },
    }),
  ])(
    'valida de nuevo antes de resolver medios o renderizar (%#)',
    async (value) => {
      const resolveMedia = vi.fn(() => media);
      await expect(renderContent(value, { resolveMedia })).rejects.toThrow();
      expect(resolveMedia).not.toHaveBeenCalled();
    },
  );

  it('no resuelve medios en documentos vacíos', async () => {
    const resolveMedia = vi.fn(() => media);
    expect(await renderContent(doc(), { resolveMedia })).toBe('');
    expect(resolveMedia).not.toHaveBeenCalled();
  });

  it('rechaza medios inexistentes, otro ID y dimensiones inválidas', async () => {
    await expect(
      renderContent(doc(image()), { resolveMedia: () => null }),
    ).rejects.toThrow('No se encontró el medio');
    await expect(
      renderContent(doc(image()), {
        resolveMedia: () => ({ ...media, id: 'otro' }),
      }),
    ).rejects.toThrow('No se encontró el medio');
    await expect(
      renderContent(doc(image()), {
        resolveMedia: () => ({ ...media, width: 0 }),
      }),
    ).rejects.toThrow('dimensiones');
  });

  it.each([
    'javascript:alert(1)',
    'data:image/svg+xml,abc',
    '//evil.test/image',
    '/\\evil.test/image',
    'https://example.test/a b',
    'relative.webp',
  ])('rechaza URL de medios peligrosa o inválida %s', async (url) => {
    await expect(
      renderContent(doc(image()), { resolveMedia: () => ({ ...media, url }) }),
    ).rejects.toThrow('URL del medio');
    await expect(
      renderContent(doc(image()), {
        resolveMedia: () => ({ ...media, thumbUrl: url }),
      }),
    ).rejects.toThrow('URL del medio');
  });

  it('propaga errores del resolver sin producir HTML incompleto', async () => {
    await expect(
      renderContent(doc(image()), {
        resolveMedia: async () => {
          throw new Error('fallo de prueba');
        },
      }),
    ).rejects.toThrow('fallo de prueba');
  });
});
