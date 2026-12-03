import { describe, expect, it } from 'vitest';
import { getSchema } from '@tiptap/core';
import { contentDocumentSchema } from '@fo/shared/content/schema';
import { demoDocument } from '$lib/content/demo-source';
import { extensions, normalizeDocument } from './schema';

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
