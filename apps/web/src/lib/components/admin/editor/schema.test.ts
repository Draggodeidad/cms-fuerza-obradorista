import { describe, expect, it } from 'vitest';
import { getSchema } from '@tiptap/core';
import {
  contentDocumentSchema,
  MAX_TEXT_LENGTH,
  MAX_CAPTION_LENGTH,
} from '@fo/shared/content/schema';
import { demoDocument } from '$lib/content/demo-source';
import { extensions } from './schema';
import { normalizeDocument } from './normalize';

const schema = getSchema(extensions);
describe('editor schema', () => {
  it('contains exactly the allowed nodes and marks', () => {
    expect(Object.keys(schema.nodes).sort()).toEqual(
      [
        'blockquote',
        'bulletList',
        'doc',
        'embed',
        'hardBreak',
        'heading',
        'horizontalRule',
        'image',
        'listItem',
        'orderedList',
        'paragraph',
        'text',
      ].sort(),
    );
    expect(Object.keys(schema.marks).sort()).toEqual([
      'bold',
      'italic',
      'link',
      'underline',
    ]);
  });
  it('round trips the complete document through ProseMirror', () => {
    const value = normalizeDocument(schema.nodeFromJSON(demoDocument).toJSON());
    expect(contentDocumentSchema.safeParse(value).success).toBe(true);
    expect(value).toEqual(demoDocument);
  });
});

it('conserva los límites de texto y pie sin atributos de ProseMirror', () => {
  const input = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'x'.repeat(MAX_TEXT_LENGTH) }],
      },
      {
        type: 'image',
        attrs: {
          mediaId: '019ab4d5-1234-7000-8000-000000000001',
          caption: 'c'.repeat(MAX_CAPTION_LENGTH),
        },
      },
    ],
  };
  const value = normalizeDocument(schema.nodeFromJSON(input).toJSON());
  expect(value).toEqual(input);
  expect(contentDocumentSchema.safeParse(value).success).toBe(true);
});
