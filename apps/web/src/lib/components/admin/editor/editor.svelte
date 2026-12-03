<script lang="ts">
  /** T20/T26: bind value and valid; id labels the editable region and imageNodeId
   * points to the first image with that mediaId; repeated occurrences use -2, -3, etc. Pass describedby for the consumer's error,
   * userId/isAdmin to the media picker. The value is always ContentDocument. */
  import { onMount } from 'svelte';
  import Heading2 from '@lucide/svelte/icons/heading-2';
  import Heading3 from '@lucide/svelte/icons/heading-3';
  import Bold from '@lucide/svelte/icons/bold';
  import Italic from '@lucide/svelte/icons/italic';
  import Underline from '@lucide/svelte/icons/underline';
  import Link from '@lucide/svelte/icons/link';
  import List from '@lucide/svelte/icons/list';
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import Quote from '@lucide/svelte/icons/quote';
  import Minus from '@lucide/svelte/icons/minus';
  import ImageIcon from '@lucide/svelte/icons/image';
  import PanelsTopLeft from '@lucide/svelte/icons/panels-top-left';
  import Undo from '@lucide/svelte/icons/undo';
  import Redo from '@lucide/svelte/icons/redo';
  import './embed.css';
  import { SvelteMap } from 'svelte/reactivity';
  import type { Editor, JSONContent } from '@tiptap/core';
  import type { ContentDocument } from '@fo/shared/content/schema';
  import {
    contentDocumentSchema,
    linkHrefSchema,
  } from '@fo/shared/content/schema';
  import { embedUrlSchema, type Embed } from '@fo/shared/content/embeds';
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { createApi, call } from '$lib/api-client';
  import { editorText as t } from '@fo/shared/ui-text/editor';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import MediaEdit from '$lib/components/admin/media-picker/media-edit.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { normalizeDocument } from './normalize';
  import { nearContentLimit } from './limits';
  import EmbedPreview from './embed-preview.svelte';
  let {
    id,
    label,
    describedby,
    userId,
    isAdmin = false,
    value = $bindable(),
    valid = $bindable(true),
    stale = $bindable([]),
  }: {
    id: string;
    label: string;
    describedby?: string;
    userId: string;
    isAdmin?: boolean;
    value: ContentDocument;
    valid?: boolean;
    stale?: StaleContent[];
  } = $props();
  let host: HTMLDivElement;
  let shell: HTMLDivElement;
  let focused = $state(false);
  let toolbar: HTMLDivElement;
  let editor = $state<Editor>();
  let revision = $state(0);
  let near = $state(false);
  let picker = $state(false);
  let replacePosition: number | undefined;
  let editing = $state<MediaItem | null>(null);
  let updateMedia: ((item: MediaItem) => void) | undefined;
  let editOpen = $state(false);
  let dialog = $state<'link' | 'embed' | null>(null);
  let url = $state('');
  let error = $state('');
  let preview = $state<Embed | null>(null);
  let focusIndex = $state(0);
  const buttons = [
    ['heading2', t.heading2, Heading2],
    ['heading3', t.heading3, Heading3],
    ['bold', t.bold, Bold],
    ['italic', t.italic, Italic],
    ['underline', t.underline, Underline],
    ['link', t.link, Link],
    ['bulletList', t.bulletList, List],
    ['orderedList', t.orderedList, ListOrdered],
    ['blockquote', t.quote, Quote],
    ['horizontalRule', t.rule, Minus],
    ['image', t.image, ImageIcon],
    ['embed', t.embed, PanelsTopLeft],
    ['undo', t.undo, Undo],
    ['redo', t.redo, Redo],
  ] as const;
  function sync(instance: Editor) {
    value = normalizeDocument(instance.getJSON());
    valid = contentDocumentSchema.safeParse(value).success;
    near = nearContentLimit(value);
    revision++;
  }
  onMount(() => {
    let disposed = false;
    const viewport = window.visualViewport;
    const resize = () => {
      if (toolbar && window.matchMedia('(max-width: 767px)').matches)
        toolbar.style.bottom = `${viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0}px`;
    };
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    void Promise.all([
      import('./engine'),
      import('./node-views'),
      import('./schema'),
    ]).then(([engine, views, schema]) => {
      if (disposed) return;
      const imageViews = views.imageView(
        id,
        (position) => {
          replacePosition = position;
          picker = true;
        },
        (item) => {
          editing = item;
          editOpen = true;
        },
      );
      updateMedia = imageViews.update;
      const image = schema.Image.extend({
        addNodeView: () => imageViews.render,
      });
      const embed = schema.Embed.extend({ addNodeView: () => views.embedView });
      editor = engine.createEditor({
        element: host,
        content: value as JSONContent,
        extensions: schema.extensions.map((extension) =>
          extension.name === 'image'
            ? image
            : extension.name === 'embed'
              ? embed
              : extension,
        ),
        editorProps: {
          attributes: {
            id,
            role: 'textbox',
            'aria-labelledby': `${id}-label`,
            'aria-multiline': 'true',
            ...(describedby ? { 'aria-describedby': describedby } : {}),
          },
        },
        onUpdate: ({ editor: instance }) => sync(instance),
        onSelectionUpdate: () => revision++,
        onTransaction: () => {
          revision++;
          views.assignImageNodeIds(host, id);
        },
      });
      views.assignImageNodeIds(host, id);
      valid = contentDocumentSchema.safeParse(value).success;
      near = nearContentLimit(value);
    });
    return () => {
      disposed = true;
      editor?.destroy();
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
    };
  });
  $effect(() => {
    const incoming = value;
    const instance = editor;
    if (!instance) return;
    const current = normalizeDocument(instance.getJSON());
    const emptyEquivalent =
      incoming.content.length === 0 &&
      current.content.length === 1 &&
      current.content[0]?.type === 'paragraph' &&
      !current.content[0].content?.length;
    if (
      !emptyEquivalent &&
      JSON.stringify(incoming) !== JSON.stringify(current)
    ) {
      instance.commands.setContent(incoming as JSONContent, {
        emitUpdate: false,
      });
      valid = contentDocumentSchema.safeParse(incoming).success;
      near = nearContentLimit(incoming);
    }
  });
  function active(key: string) {
    if (!editor || revision < 0) return false;
    if (key === 'heading2' || key === 'heading3')
      return editor.isActive('heading', { level: key === 'heading2' ? 2 : 3 });
    return editor.isActive(key);
  }
  function disabled(key: string) {
    return (
      !editor ||
      revision < 0 ||
      (key === 'undo' && !editor.can().undo()) ||
      (key === 'redo' && !editor.can().redo())
    );
  }
  function action(key: string) {
    if (!editor) return;
    const chain = editor.chain().focus();
    switch (key) {
      case 'heading2':
        chain.toggleHeading({ level: 2 }).run();
        break;
      case 'heading3':
        chain.toggleHeading({ level: 3 }).run();
        break;
      case 'bold':
        chain.toggleBold().run();
        break;
      case 'italic':
        chain.toggleItalic().run();
        break;
      case 'underline':
        chain.toggleUnderline().run();
        break;
      case 'bulletList':
        chain.toggleBulletList().run();
        break;
      case 'orderedList':
        chain.toggleOrderedList().run();
        break;
      case 'blockquote':
        chain.toggleBlockquote().run();
        break;
      case 'horizontalRule':
        chain.setHorizontalRule().run();
        break;
      case 'undo':
        chain.undo().run();
        break;
      case 'redo':
        chain.redo().run();
        break;
      case 'image':
        replacePosition = undefined;
        picker = true;
        break;
      case 'link':
      case 'embed':
        dialog = key;
        url =
          key === 'link' ? String(editor.getAttributes('link').href ?? '') : '';
        error = '';
        preview = null;
        break;
    }
  }
  function submit(test = false) {
    if (!editor || !dialog) return;
    if (dialog === 'link') {
      const result = linkHrefSchema.safeParse(url);
      if (!result.success) {
        error = result.error.issues[0]?.message ?? '';
        return;
      }
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: result.data })
        .run();
      dialog = null;
    } else {
      const result = embedUrlSchema.safeParse(url);
      if (!result.success) {
        error = result.error.issues[0]?.message ?? '';
        preview = null;
        return;
      }
      error = '';
      if (test) {
        preview = result.data;
        return;
      }
      editor
        .chain()
        .focus()
        .insertContent({ type: 'embed', attrs: result.data })
        .run();
      dialog = null;
    }
  }
  function select(items: MediaItem[]) {
    const item = items[0];
    if (!item || !editor) return;
    const node = { type: 'image', attrs: { mediaId: item.id } };
    if (replacePosition !== undefined)
      editor
        .chain()
        .focus()
        .insertContentAt(
          { from: replacePosition, to: replacePosition + 1 },
          node,
        )
        .run();
    else editor.chain().focus().insertContent(node).run();
  }
  function keyboard(event: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const enabled = [
      ...toolbar.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    ];
    const current = enabled.indexOf(event.target as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? enabled.length - 1
          : (current + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) %
            enabled.length;
    const button = enabled[next];
    if (button) {
      focusIndex = Number(button.dataset.index);
      button.focus();
    }
  }
</script>

<div
  class="editor-shell"
  class:toolbar-visible={focused}
  class:dialog-open={dialog !== null || picker || editOpen}
  bind:this={shell}
  onfocusin={() => (focused = true)}
  onfocusout={() =>
    queueMicrotask(() => {
      focused = shell.contains(document.activeElement);
    })}
>
  <div class="editor-label text-label-md" id={`${id}-label`}>{label}</div>
  <div class="editor-frame">
    <div class="toolbar-slot">
      <div
        class="editor-toolbar"
        role="toolbar"
        tabindex="-1"
        aria-label={t.toolbar}
        bind:this={toolbar}
        onkeydown={keyboard}
      >
        {#each buttons as [key, title, Icon], index (key)}
          {#if [2, 6, 10, 12].includes(index)}<span
              class="toolbar-separator"
              aria-hidden="true"
            ></span>{/if}
          <button
            type="button"
            aria-label={key === 'bold' ? t.boldAccessible : title}
            {title}
            data-index={index}
            tabindex={focusIndex === index ? 0 : -1}
            disabled={disabled(key)}
            aria-pressed={[
              'heading2',
              'heading3',
              'bold',
              'italic',
              'underline',
              'link',
              'bulletList',
              'orderedList',
              'blockquote',
            ].includes(key)
              ? active(key)
              : undefined}
            onmousedown={(event) => event.preventDefault()}
            onclick={() => action(key)}
          >
            <Icon aria-hidden="true" size={20} />
          </button>
        {/each}
      </div>
    </div>
    <div
      bind:this={host}
      class="editor-content text-body-lg [&_.tiptap_h2]:text-headline-lg [&_.tiptap_h3]:text-headline-md"
    ></div>
  </div>
  {#if !valid}<p role="alert">{t.limit}</p>{:else if near}<p role="status">
      {t.nearLimit}
    </p>{/if}
</div>
<MediaPicker
  bind:open={picker}
  bind:stale
  {userId}
  {isAdmin}
  onselect={select}
/>
{#if editing}<MediaEdit
    bind:open={editOpen}
    item={editing}
    {userId}
    onupdated={(item, changed) => {
      editing = item;
      updateMedia?.(item);
      const merged = new SvelteMap(
        stale.map((entry) => [`${entry.type}:${entry.id}`, entry]),
      );
      for (const entry of changed)
        merged.set(`${entry.type}:${entry.id}`, entry);
      stale = [...merged.values()];
    }}
    onreload={async (mediaId) => {
      const result = await call(
        createApi(fetch).api.admin.media[':id'].$get({
          param: { id: mediaId },
          query: {},
        }),
      );
      if (result.ok) {
        editing = result.data;
        updateMedia?.(result.data);
      }
    }}
  />{/if}
<Dialog.Root
  open={dialog !== null}
  onOpenChange={(open) => {
    if (!open) dialog = null;
  }}
>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>
        {dialog === 'link' ? t.linkTitle : t.embedTitle}
      </Dialog.Title><Dialog.Description>
        {dialog === 'link' ? t.linkHelp : t.embedHelp}
      </Dialog.Description>
    </Dialog.Header>
    <label for={`${id}-url`}>{t.url}</label>
    <Input
      id={`${id}-url`}
      bind:value={url}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-url-error` : undefined}
    />
    {#if error}<p id={`${id}-url-error`} role="alert">{error}</p>{/if}
    {#if preview}<EmbedPreview embed={preview} />{/if}
    <Dialog.Footer>
      {#if dialog === 'embed'}<Button
          variant="outline"
          onclick={() => submit(true)}
        >
          {t.test}
        </Button>{/if}<Button onclick={() => submit()}>{t.insert}</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>

<style>
  .editor-frame {
    border: 1px solid var(--color-subtle);
  }
  .editor-label {
    margin-bottom: var(--spacing-sm);
  }
  .toolbar-slot {
    position: sticky;
    top: 0;
    z-index: 10;
    min-height: var(--spacing-touch-target);
  }
  .editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    padding: var(--spacing-xs);
    position: relative;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-rule);
  }
  .editor-toolbar button {
    flex: 0 0 auto;
    min-height: var(--spacing-touch-target);
    min-width: var(--spacing-touch-target);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-sm);
    border: 1px solid var(--color-rule-strong);
    border-radius: var(--radius-md);
    white-space: nowrap;
  }
  .toolbar-separator {
    align-self: stretch;
    border-left: 1px solid var(--color-rule-strong);
    margin-inline: var(--spacing-xs);
  }
  .editor-toolbar button[aria-pressed='true'] {
    background: var(--color-primary-soft);
    border: var(--spacing-xs) solid var(--color-primary);
  }
  .editor-content :global(.tiptap) {
    min-height: calc(var(--spacing-4xl) + var(--spacing-lg));
    position: relative;
    overflow-wrap: anywhere;
    padding: var(--spacing-lg);
    white-space: pre-wrap;
  }
  .editor-content :global(.tiptap p),
  .editor-content :global(.tiptap ul),
  .editor-content :global(.tiptap ol),
  .editor-content :global(.tiptap blockquote),
  .editor-content :global(.tiptap figure:not(.embed-facade)),
  .editor-content :global(.tiptap hr) {
    margin-block: var(--spacing-lg);
  }
  .editor-content :global(.tiptap > :first-child) {
    margin-block-start: 0;
  }
  .editor-content :global(.tiptap > :last-child) {
    margin-block-end: 0;
  }
  .editor-content :global(.tiptap h2),
  .editor-content :global(.tiptap h3) {
    margin-block: var(--spacing-xl) var(--spacing-md);
  }
  .editor-content :global(.tiptap ul),
  .editor-content :global(.tiptap ol) {
    padding-inline-start: var(--spacing-lg);
  }
  .editor-content :global(.tiptap ul) {
    list-style: disc;
  }
  .editor-content :global(.tiptap ol) {
    list-style: decimal;
  }
  .editor-content :global(.tiptap li > p) {
    margin-block: 0;
  }
  .editor-content :global(.tiptap blockquote) {
    border-inline-start: var(--spacing-xs) solid var(--color-primary);
    padding-inline-start: var(--spacing-md);
  }
  .editor-content :global(.tiptap a:not(.embed-facade a)) {
    color: var(--color-primary);
    text-decoration: underline;
  }
  .editor-content :global(.tiptap img:not(.embed-facade img)) {
    max-width: 100%;
    height: auto;
  }
  .editor-content :global(.ProseMirror-selectednode) {
    outline: 2px solid var(--color-focus);
  }
  .editor-content :global(.ProseMirror-gapcursor) {
    display: none;
    position: absolute;
    pointer-events: none;
  }
  .editor-content :global(.ProseMirror-focused .ProseMirror-gapcursor) {
    display: block;
  }
  .editor-content :global(.ProseMirror-gapcursor::after) {
    content: '';
    display: block;
    width: var(--spacing-lg);
    border-top: 1px solid var(--color-ink);
  }
  .editor-content :global(.ProseMirror-hideselection) {
    caret-color: transparent;
  }
  .editor-content :global(.ProseMirror-hideselection *::selection) {
    background: transparent;
  }
  .editor-content :global(.editor-image) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    background: var(--color-surface-sunken);
  }
  .editor-content :global(.editor-image img),
  .editor-content :global(.editor-image p),
  .editor-content :global(.editor-image textarea),
  .editor-content :global(.editor-image span) {
    grid-column: 1 / -1;
  }
  .editor-content :global(.editor-image textarea) {
    width: 100%;
    min-height: var(--spacing-3xl);
    border: 1px solid var(--color-rule-strong);
    background: var(--color-surface);
    padding: var(--spacing-sm);
    resize: vertical;
  }
  .editor-content :global(.editor-image button) {
    min-height: var(--spacing-touch-target);
    padding: var(--spacing-sm);
    border: 1px solid var(--color-rule-strong);
    background: var(--color-surface);
  }
  .editor-content :global(.editor-image p:empty) {
    display: none;
  }
  @media (max-width: 767px) {
    .toolbar-slot {
      min-height: 0;
      position: static;
    }
    .toolbar-visible .editor-content :global(.tiptap) {
      padding-bottom: calc(var(--spacing-lg) + var(--spacing-3xl));
    }
    .editor-toolbar {
      flex-wrap: nowrap;
      overflow-x: auto;
      z-index: 40;
      visibility: hidden;
      position: fixed;
      top: auto;
      bottom: 0;
      left: 0;
      right: 0;
    }
    .toolbar-visible .editor-toolbar {
      visibility: visible;
    }
    .dialog-open .editor-toolbar {
      visibility: hidden;
    }
  }
</style>
