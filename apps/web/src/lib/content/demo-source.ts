import type { MediaItem } from '@fo/shared/dto';

const id = '019ab4d5-1234-7000-8000-000000000001';
export const demoMedia: MediaItem = {
  id,
  r2Key: 'demo',
  thumbR2Key: 'demo',
  url: '/src/lib/content/demo.png',
  thumbUrl: '/src/lib/content/demo.png',
  width: 1200,
  height: 800,
  altText: 'Imagen de ejemplo',
  originalName: null,
  mimeType: 'image/png',
  sizeBytes: 1024,
  credit: 'Crédito: comunidad',
  uploadedBy: null,
  createdAt: '1970-01-01T00:00:00.000Z',
  updatedAt: '1970-01-01T00:00:00.000Z',
};
const paragraph = (text: string) => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});
const list = (type: string, items: string[]) => ({
  type,
  content: items.map((text) => ({
    type: 'listItem',
    content: [paragraph(text)],
  })),
});
export const demoDocument = {
  type: 'doc',
  content: [
    paragraph(
      'Las comunidades se reúnen para compartir propuestas y construir soluciones.',
    ),
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Trabajo en comunidad' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Una conversación ' },
        { type: 'text', text: 'colectiva', marks: [{ type: 'bold' }] },
        { type: 'text', text: ', abierta', marks: [{ type: 'italic' }] },
        {
          type: 'text',
          text: ' y participativa.',
          marks: [{ type: 'underline' }],
        },
        { type: 'hardBreak' },
        {
          type: 'text',
          text: 'Conoce más',
          marks: [
            { type: 'link', attrs: { href: 'https://example.org/?a=1&b=2' } },
          ],
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 3 },
      content: [{ type: 'text', text: 'Acuerdos' }],
    },
    list('bulletList', [
      'Escuchar a las comunidades.',
      'Organizar el trabajo.',
    ]),
    list('orderedList', ['Dialogar.', 'Actuar.']),
    {
      type: 'blockquote',
      content: [paragraph('La organización empieza con la palabra.')],
    },
    { type: 'horizontalRule' },
    {
      type: 'image',
      attrs: {
        mediaId: id,
        caption: 'Una imagen de ejemplo. Crédito: comunidad',
      },
    },
    ...[
      {
        provider: 'youtube',
        id: 'dQw4w9WgXcQ',
        url: 'https://youtu.be/dQw4w9WgXcQ',
      },
      {
        provider: 'facebook',
        id: '123',
        url: 'https://facebook.com/usuario/posts/123',
      },
      {
        provider: 'instagram',
        id: 'ABC123',
        url: 'https://instagram.com/p/ABC123/',
      },
      {
        provider: 'tiktok',
        id: '123',
        url: 'https://tiktok.com/@usuario/video/123',
      },
      { provider: 'x', id: '123', url: 'https://x.com/usuario/status/123' },
    ].map((attrs) => ({ type: 'embed', attrs })),
  ],
};
