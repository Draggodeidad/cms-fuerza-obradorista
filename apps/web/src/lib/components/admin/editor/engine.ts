import { Editor, type EditorOptions } from '@tiptap/core';
import { linkHrefSchema } from '@fo/shared/content/schema';
import { extensions } from './schema';

/** Remove hostile and unsupported pasted elements before ProseMirror parses them. */
export function cleanPastedHTML(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const node of doc.querySelectorAll(
    'script,style,iframe,object,embed,img,svg,math',
  ))
    node.remove();
  for (const element of doc.body.querySelectorAll('*')) {
    const href = element.tagName === 'A' ? element.getAttribute('href') : null;
    for (const attribute of [...element.attributes])
      element.removeAttribute(attribute.name);
    if (href && linkHrefSchema.safeParse(href).success)
      element.setAttribute('href', href);
    if (element.tagName === 'A' && !element.hasAttribute('href'))
      element.replaceWith(...element.childNodes);
  }
  return doc.body.innerHTML;
}

export function createEditor(options: Partial<EditorOptions>): Editor {
  return new Editor({
    ...options,
    extensions: options.extensions ?? extensions,
    injectCSS: false,
    enablePasteRules: false,
    editorProps: {
      ...options.editorProps,
      transformPastedHTML: cleanPastedHTML,
    },
  });
}
