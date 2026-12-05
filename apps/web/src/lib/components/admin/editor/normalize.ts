import type { JSONContent } from '@tiptap/core';
import type { ContentDocument } from '@fo/shared/content/schema';

/** Tiptap adds implementation attributes; remove them before validation/storage. */
export function normalizeDocument(json: JSONContent): ContentDocument {
  function clean(node: JSONContent): JSONContent {
    const result: JSONContent = {};
    if (node.type !== undefined) result.type = node.type;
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
