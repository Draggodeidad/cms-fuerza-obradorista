import { Node, mergeAttributes, type JSONContent } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import type { ContentDocument } from '@fo/shared/content/schema';

/** Atom nodes persist identifiers only; display is supplied by the editor node view. */
const Image = Node.create({
  name: 'image',
  group: 'block',
  atom: true,
  addAttributes: () => ({
    mediaId: { default: null },
    caption: { default: null },
  }),
  parseHTML: () => [],
  renderHTML: ({ HTMLAttributes }) => [
    'figure',
    mergeAttributes(HTMLAttributes),
  ],
});
const Embed = Node.create({
  name: 'embed',
  group: 'block',
  atom: true,
  addAttributes: () => ({
    provider: { default: null },
    id: { default: null },
    url: { default: null },
  }),
  parseHTML: () => [],
  renderHTML: ({ HTMLAttributes }) => [
    'figure',
    mergeAttributes(HTMLAttributes),
  ],
});

export const extensions = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    strike: false,
    heading: { levels: [2, 3] },
    link: { openOnClick: false, autolink: false, linkOnPaste: false },
  }),
  Image,
  Embed,
];

/** Tiptap adds implementation attributes; remove them before validation/storage. */
export function normalizeDocument(json: JSONContent): ContentDocument {
  function clean(node: JSONContent): JSONContent {
    const result: JSONContent = { type: node.type };
    if (node.text !== undefined) result.text = node.text;
    if (node.marks?.length) {
      result.marks = node.marks.map((mark) =>
        mark.type === 'link'
          ? { type: 'link', attrs: { href: mark.attrs?.href } }
          : { type: mark.type },
      );
    }
    if (node.type === 'heading') result.attrs = { level: node.attrs?.level };
    if (node.type === 'image') {
      result.attrs = { mediaId: node.attrs?.mediaId };
      if (node.attrs?.caption != null)
        result.attrs.caption = node.attrs.caption;
    }
    if (node.type === 'embed') {
      result.attrs = {
        provider: node.attrs?.provider,
        id: node.attrs?.id,
        url: node.attrs?.url,
      };
    }
    if (node.content?.length || node.type === 'doc')
      result.content = (node.content ?? []).map(clean);
    return result;
  }
  return clean(json) as ContentDocument;
}
