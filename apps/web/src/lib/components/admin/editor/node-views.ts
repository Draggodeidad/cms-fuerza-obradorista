import type { NodeViewRenderer } from '@tiptap/core';
import type { MediaItem } from '@fo/shared/dto';
import { embedLabels } from './embed-labels';
import type { Embed } from '@fo/shared/content/embeds';
import { MAX_CAPTION_LENGTH } from '@fo/shared/content/schema';
import { editorText as t } from '@fo/shared/ui-text/editor';
import { createApi, call } from '$lib/api-client';

export const imageNodeId = (
  editorId: string,
  mediaId: string,
  occurrence = 1,
) => `${editorId}-image-${mediaId}${occurrence > 1 ? `-${occurrence}` : ''}`;

/** Update IDs in document order so T14 always targets the first occurrence. */
export function assignImageNodeIds(host: HTMLElement, editorId: string) {
  const counts = new Map<string, number>();
  for (const image of host.querySelectorAll<HTMLElement>(
    '[data-editor-media-id]',
  )) {
    const mediaId = image.dataset.editorMediaId!;
    const count = (counts.get(mediaId) ?? 0) + 1;
    counts.set(mediaId, count);
    image.id = imageNodeId(editorId, mediaId, count);
  }
}

export function imageView(
  editorId: string,
  replace: (position: number) => void,
  edit: (item: MediaItem) => void,
) {
  type MediaResult = MediaItem | 'missing' | 'error';
  const cache = new Map<string, Promise<MediaResult>>();
  const listeners = new Map<string, Set<(item: MediaResult) => void>>();
  const load = (id: string) => {
    if (!cache.has(id))
      cache.set(
        id,
        call(
          createApi(fetch).api.admin.media[':id'].$get({
            param: { id },
            query: {},
          }),
        ).then((result): MediaResult => {
          if (result.ok) return result.data;
          if (result.error.kind === 'api' && result.error.status === 404)
            return 'missing';
          cache.delete(id);
          return 'error';
        }),
      );
    return cache.get(id)!;
  };
  const render: NodeViewRenderer = ({ node, editor, getPos }) => {
    const dom = document.createElement('figure');
    dom.contentEditable = 'false';
    dom.dataset.editorMediaId = String(node.attrs.mediaId);
    dom.id = imageNodeId(editorId, String(node.attrs.mediaId));
    dom.tabIndex = -1;
    dom.className = 'editor-image';
    const message = document.createElement('p');
    const picture = document.createElement('img');
    picture.hidden = true;
    const caption = document.createElement('textarea');
    caption.value = String(node.attrs.caption ?? '');
    caption.maxLength = MAX_CAPTION_LENGTH;
    caption.setAttribute('aria-label', t.caption);
    const count = document.createElement('span');
    const refresh = () => {
      count.textContent = `${caption.value.length} / ${MAX_CAPTION_LENGTH}`;
    };
    refresh();
    caption.addEventListener('input', () => {
      const pos = getPos();
      if (pos !== undefined)
        editor.view.dispatch(
          editor.state.tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            caption: caption.value,
          }),
        );
      refresh();
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = t.remove;
    remove.addEventListener('click', () => {
      const pos = getPos();
      if (pos !== undefined)
        editor.commands.deleteRange({ from: pos, to: pos + node.nodeSize });
    });
    const replacement = document.createElement('button');
    replacement.type = 'button';
    replacement.textContent = t.replace;
    replacement.addEventListener('click', () => {
      const pos = getPos();
      if (pos !== undefined) replace(pos);
    });
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.textContent = t.retry;
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = t.editAlt;
    for (const child of [message, picture, caption, count, remove, replacement])
      dom.appendChild(child);
    const id = String(node.attrs.mediaId);
    const show = (item: MediaResult) => {
      message.textContent = '';
      picture.hidden = true;
      editButton.remove();
      retryButton.remove();
      if (typeof item === 'string') {
        message.textContent = item === 'missing' ? t.missing : t.mediaError;
        if (item === 'error') {
          retryButton.onclick = () => {
            retryButton.disabled = true;
            void load(id).then((result) => {
              retryButton.disabled = false;
              show(result);
            });
          };
          dom.appendChild(retryButton);
        }
        return;
      }
      picture.src = item.url;
      picture.alt = item.altText;
      picture.width = item.width;
      picture.height = item.height;
      picture.hidden = false;
      if (!item.altText.trim()) {
        message.textContent = t.altMissing;
        editButton.onclick = () => edit(item);
        dom.appendChild(editButton);
      }
    };
    if (!listeners.has(id)) listeners.set(id, new Set());
    listeners.get(id)!.add(show);
    void load(id).then(show);
    return {
      dom,
      destroy: () => listeners.get(id)?.delete(show),
      update: (updated) => {
        if (
          updated.type !== node.type ||
          updated.attrs.mediaId !== node.attrs.mediaId
        )
          return false;
        node = updated;
        if (document.activeElement !== caption)
          caption.value = String(updated.attrs.caption ?? '');
        refresh();
        return true;
      },
      ignoreMutation: () => true,
      stopEvent: (event) =>
        event.target instanceof HTMLElement &&
        ['BUTTON', 'TEXTAREA'].includes(event.target.tagName),
    };
  };
  return {
    render,
    update: (item: MediaItem) => {
      cache.set(item.id, Promise.resolve(item));
      listeners.get(item.id)?.forEach((listener) => listener(item));
    },
  };
}

export const embedView: NodeViewRenderer = ({ node }) => {
  const dom = document.createElement('div');
  dom.contentEditable = 'false';
  dom.className = 'editor-embed';
  const figure = document.createElement('figure');
  figure.className = 'embed-facade';
  const provider = node.attrs.provider as Embed['provider'];
  if (provider === 'youtube') {
    const thumbnail = document.createElement('img');
    thumbnail.src = `https://i.ytimg.com/vi/${encodeURIComponent(String(node.attrs.id))}/hqdefault.jpg`;
    thumbnail.width = 480;
    thumbnail.height = 360;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    figure.appendChild(thumbnail);
  }
  const link = document.createElement('a');
  link.href = String(node.attrs.url);
  link.target = '_blank';
  link.rel = 'noopener noreferrer nofollow';
  link.textContent = embedLabels[provider];
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.provider = String(node.attrs.provider);
  button.dataset.id = String(node.attrs.id);
  button.textContent = embedLabels[provider];
  figure.appendChild(link);
  figure.appendChild(button);
  dom.appendChild(figure);
  let cleanup: (() => void) | undefined;
  void import('$lib/content/embed-facade').then(({ embedFacade }) => {
    cleanup = embedFacade(dom).destroy;
  });
  return { dom, destroy: () => cleanup?.(), stopEvent: () => true };
};
