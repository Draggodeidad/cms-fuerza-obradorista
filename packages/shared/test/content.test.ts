import { describe, expect, it } from 'vitest';
import { EMBED_URL_ERROR, parseEmbedUrl } from '@fo/shared/content/embeds';
import {
  collectMediaIds,
  contentDocumentSchema,
  MAX_CONTENT_BYTES,
  MAX_CONTENT_DEPTH,
  MAX_CONTENT_NODES,
  MAX_TEXT_LENGTH,
} from '@fo/shared/content/schema';

const mediaId = '019ab4d5-1234-7000-8000-000000000001';
const otherId = '019ab4d5-1234-7000-8000-000000000002';
const paragraph = (text = 'Texto') => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});
const doc = (...content: unknown[]) => ({ type: 'doc', content });
const image = (id = mediaId) => ({ type: 'image', attrs: { mediaId: id } });

export const validEmbeds = [
  ['youtube', 'dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ'],
  ['x', '123456789', 'https://x.com/usuario/status/123456789'],
  ['facebook', '123456789', 'https://www.facebook.com/usuario/posts/123456789'],
  ['instagram', 'AbCd_123-xy', 'https://www.instagram.com/p/AbCd_123-xy/'],
  ['tiktok', '123456789', 'https://www.tiktok.com/@usuario/video/123456789'],
] as const;

describe('parseEmbedUrl', () => {
  it.each(validEmbeds)('reconoce %s', (provider, id, url) => {
    expect(parseEmbedUrl(url)).toEqual({ provider, id, url });
  });

  it.each([
    'https://youtube.com/channel/dQw4w9WgXcQ',
    'https://x.com/usuario',
    'https://facebook.com/usuario/photos/123456789',
    'https://instagram.com/usuario/',
    'https://tiktok.com/@usuario',
    'https://example.com/video/123',
    'https://fb.watch/abc',
    'https://vm.tiktok.com/abc',
    'https://youtu.be/short',
    'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ',
    'https://evil.test/?url=https://youtu.be/dQw4w9WgXcQ',
    'https://evil.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com@evil.test/watch?v=dQw4w9WgXcQ',
    'https://user@youtu.be/dQw4w9WgXcQ',
    'https://youtu.be:444/dQw4w9WgXcQ',
    'http://youtu.be/dQw4w9WgXcQ',
    'javascript:alert(1)',
    '<iframe src="https://youtu.be/dQw4w9WgXcQ"></iframe>',
    ' https://youtu.be/dQw4w9WgXcQ',
    'https://youtu.be/\ndQw4w9WgXcQ',
    'https://youtu.be\\@evil.test/dQw4w9WgXcQ',
    'https://x.com/a/status/123/extra',
    `https://x.com/a/status/${'1'.repeat(257)}`,
    `https://youtu.be/dQw4w9WgXcQ?q=${'x'.repeat(2048)}`,
  ])('rechaza %s con el mensaje exacto', (url) => {
    expect(() => parseEmbedUrl(url)).toThrow(new Error(EMBED_URL_ERROR));
  });

  it.each([
    ['dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1'],
    ['dQw4w9WgXcQ', 'https://youtube.com/shorts/dQw4w9WgXcQ'],
    ['123', 'https://twitter.com/usuario/status/123?s=20'],
    ['pfbidABC123', 'https://facebook.com/usuario/posts/pfbidABC123/'],
    ['123', 'https://facebook.com/usuario/videos/123/'],
    ['123', 'https://facebook.com/videos/123'],
    ['123', 'https://facebook.com/reel/123/'],
    ['123', 'https://facebook.com/watch/?v=123'],
    ['123', 'https://facebook.com/permalink.php?story_fbid=123&id=456'],
    ['AbC123', 'https://instagram.com/reel/AbC123/?igsh=abc'],
  ])('extrae el ID %s en variantes admitidas', (id, url) => {
    expect(parseEmbedUrl(url).id).toBe(id);
  });
});

describe('contentDocumentSchema', () => {
  it('acepta todos los nodos y marcas de la lista cerrada', () => {
    const value = doc(
      paragraph(),
      { type: 'paragraph' },
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'H2' }],
      },
      { type: 'heading', attrs: { level: 3 } },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: '<script>',
            marks: [
              { type: 'bold' },
              { type: 'italic' },
              { type: 'underline' },
              { type: 'link', attrs: { href: 'https://example.test' } },
            ],
          },
          { type: 'hardBreak' },
        ],
      },
      {
        type: 'bulletList',
        content: [{ type: 'listItem', content: [paragraph()] }],
      },
      {
        type: 'orderedList',
        content: [{ type: 'listItem', content: [paragraph()] }],
      },
      { type: 'blockquote', content: [paragraph()] },
      { type: 'horizontalRule' },
      image(),
      { type: 'image', attrs: { mediaId: otherId, caption: '<pie>' } },
      ...validEmbeds.map(([, , url]) => ({
        type: 'embed',
        attrs: parseEmbedUrl(url),
      })),
    );
    expect(contentDocumentSchema.parse(value)).toEqual(value);
    expect(contentDocumentSchema.parse(doc())).toEqual(doc());
  });

  it.each([
    'https://example.test/a?x=1&b=2',
    'http://example.test',
    'mailto:correo@example.test',
  ])('acepta enlace %s', (href) => {
    expect(
      contentDocumentSchema.safeParse(
        doc({
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'enlace',
              marks: [{ type: 'link', attrs: { href } }],
            },
          ],
        }),
      ).success,
    ).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,abc',
    'vbscript:abc',
    '//example.test',
    '/ruta',
    'java\nscript:alert(1)',
    ' https://example.test',
  ])('rechaza enlace %s', (href) => {
    expect(
      contentDocumentSchema.safeParse(
        doc({
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'enlace',
              marks: [{ type: 'link', attrs: { href } }],
            },
          ],
        }),
      ).success,
    ).toBe(false);
  });

  it.each([
    '<p>HTML</p>',
    { type: 'doc', content: [], html: '<script>' },
    doc({ type: 'html', text: '<p>HTML</p>' }),
    doc({ type: 'codeBlock', content: [] }),
    doc({ type: 'paragraph', attrs: { class: 'x' } }),
    doc({ type: 'heading', attrs: { level: 1 } }),
    doc({ type: 'heading', attrs: { level: 2, class: 'x' } }),
    doc({ type: 'image', attrs: { mediaId, src: 'https://example.test' } }),
    doc({ type: 'image', attrs: { mediaId: 'not-a-uuid' } }),
    doc({ type: 'hardBreak' }),
    doc({ type: 'listItem', content: [paragraph()] }),
    doc({ type: 'orderedList', attrs: { start: 1 }, content: [] }),
    doc({ type: 'bulletList', content: [paragraph()] }),
    doc({ type: 'blockquote', content: [doc()] }),
    doc({ type: 'paragraph', content: [image()] }),
    doc({ type: 'paragraph', content: [{ type: 'hardBreak', attrs: {} }] }),
    doc({
      type: 'paragraph',
      content: [{ type: 'text', text: 'x', html: 'x' }],
    }),
    doc({
      type: 'paragraph',
      content: [{ type: 'text', text: 'x', marks: [{ type: 'strike' }] }],
    }),
    doc({
      type: 'paragraph',
      content: [
        { type: 'text', text: 'x', marks: [{ type: 'bold', attrs: {} }] },
      ],
    }),
    doc({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'x',
          marks: [{ type: 'bold' }, { type: 'bold' }],
        },
      ],
    }),
    doc({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'x',
          marks: [
            {
              type: 'link',
              attrs: { href: 'https://example.test', target: '_blank' },
            },
          ],
        },
      ],
    }),
    doc({
      type: 'paragraph',
      content: [{ type: 'text', text: 'x'.repeat(MAX_TEXT_LENGTH + 1) }],
    }),
    doc({ type: 'image', attrs: { mediaId, caption: 'x'.repeat(2001) } }),
  ])(
    'rechaza HTML, atributos extra o estructura fuera del contrato (%#)',
    (value) => {
      expect(contentDocumentSchema.safeParse(value).success).toBe(false);
    },
  );

  it('exige coherencia exacta de provider/id/url y attrs estrictos en embeds', () => {
    const attrs = parseEmbedUrl(validEmbeds[0][2]);
    for (const invalid of [
      { ...attrs, provider: 'x' },
      { ...attrs, id: 'different' },
      { ...attrs, url: 'https://example.test' },
      { ...attrs, html: '<iframe>' },
    ]) {
      expect(
        contentDocumentSchema.safeParse(doc({ type: 'embed', attrs: invalid }))
          .success,
      ).toBe(false);
    }
  });

  it('limita profundidad antes de la recursión y rechaza ciclos sin desbordar la pila', () => {
    let value: unknown = paragraph();
    for (let i = 0; i < MAX_CONTENT_DEPTH * 100; i++)
      value = { type: 'blockquote', content: [value] };
    expect(contentDocumentSchema.safeParse(doc(value)).success).toBe(false);
    const cyclic: { type: string; content: unknown[] } = doc();
    cyclic.content.push(cyclic);
    expect(contentDocumentSchema.safeParse(cyclic).success).toBe(false);
  });

  it('acepta anidación dentro del límite y rechaza un nodo desconocido en su interior', () => {
    const nest = (leaf: unknown) => {
      let value = leaf;
      for (let i = 0; i < 12; i++)
        value = { type: 'blockquote', content: [value] };
      return doc(value);
    };
    expect(contentDocumentSchema.safeParse(nest(paragraph())).success).toBe(
      true,
    );
    expect(
      contentDocumentSchema.safeParse(nest({ type: 'script' })).success,
    ).toBe(false);
  });

  it('limita cantidad de nodos y tamaño UTF-8 total', () => {
    expect(
      contentDocumentSchema.safeParse(
        doc(
          ...Array.from({ length: MAX_CONTENT_NODES }, () => ({
            type: 'horizontalRule',
          })),
        ),
      ).success,
    ).toBe(false);
    const largeText = 'á'.repeat(MAX_TEXT_LENGTH);
    const oversized = doc(
      ...Array.from({ length: 6 }, () => paragraph(largeText)),
    );
    expect(
      new TextEncoder().encode(JSON.stringify(oversized)).length,
    ).toBeGreaterThan(MAX_CONTENT_BYTES);
    expect(contentDocumentSchema.safeParse(oversized).success).toBe(false);
  });

  it('recolecta IDs únicos en orden incluyendo listas y citas y conserva el contrato S-9', () => {
    const value = contentDocumentSchema.parse(
      doc(image(), {
        type: 'blockquote',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [paragraph(), image(otherId), image()],
              },
            ],
          },
        ],
      }),
    );
    expect(collectMediaIds(value)).toEqual([mediaId, otherId]);
    expect(JSON.stringify(value)).toContain(`"mediaId":"${mediaId}"`);
    expect(
      collectMediaIds(contentDocumentSchema.parse(doc(paragraph()))),
    ).toEqual([]);
  });
});
