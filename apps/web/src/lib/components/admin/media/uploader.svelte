<script lang="ts">
  import { onDestroy } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { Progress } from '$lib/components/ui/progress';
  import { z } from 'zod';
  import { isoDateSchema } from '@fo/shared/dto';
  import { imageMimeTypeSchema } from '@fo/shared/media';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { Button } from '$lib/components/ui/button';
  import { mapFailure, type ApiFailure } from '$lib/api-client';
  import { hc } from 'hono/client';
  import type { AppType } from '@fo/server';
  import { uploadText as t } from '@fo/shared/ui-text/upload';
  import { errorsText } from '@fo/shared/ui-text/errors';
  import { shellText } from '@fo/shared/ui-text/shell';
  import type { MediaItem } from '@fo/shared/dto';
  import { compressImage, type CompressedImage } from './compress';

  /** One selection/drop is a batch. onuploaded receives each validated response;
   * onbatchend receives its final results, including unconfirmed sent names for
   * successful responses that could not be validated; onsessionexpired lets a form
   * preserve its draft and open the session dialog. Callbacks must not throw. */
  const mediaSchema: z.ZodType<MediaItem> = z.object({
    id: z.string(),
    r2Key: z.string(),
    thumbR2Key: z.string(),
    url: z.string(),
    thumbUrl: z.string(),
    originalName: z.string().nullable(),
    mimeType: imageMimeTypeSchema,
    sizeBytes: z.number(),
    width: z.number(),
    height: z.number(),
    altText: z.string(),
    credit: z.string().nullable(),
    uploadedBy: z.string().nullable(),
    createdAt: isoDateSchema,
    updatedAt: isoDateSchema,
  });
  type BatchResult = {
    uploaded: MediaItem[];
    errors: { name: string; message: string }[];
    cancelled: string[];
    unconfirmed: string[];
  };
  let {
    multiple = true,
    onuploaded,
    onbatchend,
    onsessionexpired,
    onfailure,
  }: {
    multiple?: boolean;
    onuploaded?: (item: MediaItem) => void;
    onbatchend?: (result: BatchResult) => void;
    onfailure?: (name: string, error: ApiFailure) => void;
    onsessionexpired?: (
      error: Extract<ApiFailure, { kind: 'session-expired' }>,
    ) => void;
  } = $props();
  type State =
    | 'queued'
    | 'compressing'
    | 'uploading'
    | 'done'
    | 'error'
    | 'cancelled'
    | 'unconfirmed';
  type Entry = {
    id: number;
    file: File;
    state: State;
    progress: number;
    error: string;
    xhr?: XMLHttpRequest;
    generation: number;
    preview?: string;
    batch: number;
    item?: MediaItem;
    sentName?: string;
  };
  let entries = $state<Entry[]>([]);
  let input: HTMLInputElement;
  let nextId = 0;
  let decoding = false;
  let active = 0;
  let destroyed = false;
  let nextBatch = 0;
  let dragging = $state(false);
  let notice = $state('');
  const completed = new SvelteSet<number>();

  function finishBatches() {
    for (const batch of new Set(entries.map((entry) => entry.batch))) {
      const group = entries.filter((entry) => entry.batch === batch);
      if (
        completed.has(batch) ||
        group.some(
          (entry) =>
            !['done', 'error', 'cancelled', 'unconfirmed'].includes(
              entry.state,
            ),
        )
      )
        continue;
      completed.add(batch);
      try {
        onbatchend?.({
          uploaded: group.flatMap((entry) => (entry.item ? [entry.item] : [])),
          errors: group
            .filter((entry) => entry.state === 'error')
            .map((entry) => ({ name: entry.file.name, message: entry.error })),
          unconfirmed: group
            .filter((entry) => entry.state === 'unconfirmed')
            .map((entry) => entry.sentName!),
          cancelled: group
            .filter((entry) => entry.state === 'cancelled')
            .map((entry) => entry.file.name),
        });
      } catch (error) {
        console.error(error);
      }
    }
  }
  function revoke(entry: Entry) {
    if (entry.preview) URL.revokeObjectURL(entry.preview);
    delete entry.preview;
  }

  function add(files: FileList | File[]) {
    const selected = Array.from(files);
    notice = !multiple && selected.length > 1 ? t.singleWarning : '';
    const batch = nextBatch++;
    entries.push(
      ...(multiple ? selected : selected.slice(0, 1)).map((file) => ({
        batch,
        id: nextId++,
        file,
        state: 'queued' as const,
        progress: 0,
        error: '',
        generation: 0,
      })),
    );
    pump();
  }
  function message(error: ApiFailure): string {
    if (error.kind === 'api' || error.kind === 'auth') return error.message;
    if (error.kind === 'network') return t.network;
    if (error.kind === 'session-expired') return t.session;
    if (error.kind === 'rate-limited') return t.limited;
    if (error.kind === 'unexpected')
      return `${errorsText.unexpected}${error.requestId ? ` (${shellText.requestId}: ${error.requestId})` : ''}`;
    return t.unexpected;
  }
  function upload(entry: Entry, data: CompressedImage, generation: number) {
    active++;
    revoke(entry);
    entry.preview = URL.createObjectURL(data.thumbnail);
    entry.state = 'uploading';
    const xhr = new XMLHttpRequest();
    entry.xhr = xhr;
    const form = new FormData();
    const ext = data.image.type === 'image/webp' ? 'webp' : 'jpg';
    const base =
      entry.file.name
        .replace(/\.[^.]*$/, '')
        .split('')
        .map((char) =>
          char.charCodeAt(0) < 32 ||
          char.charCodeAt(0) === 127 ||
          char === '/' ||
          char === '\\'
            ? '_'
            : char,
        )
        .join('')
        .trim()
        .slice(0, 180) || 'archivo';
    entry.sentName = `${base}.${ext}`;
    form.append('image', data.image, entry.sentName);
    const thumbExt = data.thumbnail.type === 'image/webp' ? 'webp' : 'jpg';
    form.append('thumbnail', data.thumbnail, `miniatura.${thumbExt}`);
    form.append('width', String(data.width));
    form.append('height', String(data.height));
    xhr.open(
      'POST',
      hc<AppType>(window.location.origin).api.admin.media.$url().toString(),
    );
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        entry.progress = Math.round((event.loaded / event.total) * 100);
    };
    xhr.onload = () => {
      if (entry.generation !== generation || destroyed) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        let item: MediaItem | undefined;
        try {
          item = mediaSchema.parse(JSON.parse(xhr.responseText));
        } catch {
          /* 201 already stored; never retry it. */
        }
        entry.state = item ? 'done' : 'unconfirmed';
        entry.progress = 100;
        if (item) {
          entry.item = item;
          try {
            onuploaded?.(item);
          } catch (error) {
            console.error(error);
          }
        }
      } else {
        let body: unknown;
        try {
          body = JSON.parse(xhr.responseText);
        } catch {
          body = undefined;
        }
        const headers = new Headers();
        const retry = xhr.getResponseHeader('x-retry-after');
        if (retry) headers.set('x-retry-after', retry);
        const requestId = xhr.getResponseHeader('x-request-id');
        if (requestId) headers.set('x-request-id', requestId);
        const failure = mapFailure(
          xhr.status,
          headers,
          xhr.status >= 500 ? undefined : body,
        ).error;
        entry.error = message(failure);
        try {
          onfailure?.(entry.file.name, failure);
        } catch (error) {
          console.error(error);
        }
        if (failure.kind === 'session-expired') {
          try {
            onsessionexpired?.(failure);
          } catch (error) {
            console.error(error);
          }
        }
        entry.state = 'error';
      }
    };
    xhr.onerror = () => {
      if (entry.generation === generation && !destroyed) {
        entry.error = t.network;
        try {
          onfailure?.(entry.file.name, { kind: 'network' });
        } catch (error) {
          console.error(error);
        }
        entry.state = 'error';
      }
    };
    xhr.onloadend = () => {
      active--;
      delete entry.xhr;
      if (!destroyed) {
        pump();
        finishBatches();
      }
    };
    xhr.send(form);
  }
  function pump() {
    if (destroyed || decoding || active >= 3) return;
    const entry = entries.find((item) => item.state === 'queued');
    if (!entry) return;
    decoding = true;
    entry.state = 'compressing';
    const generation = entry.generation;
    void compressImage(entry.file)
      .then((data) => {
        if (entry.generation === generation && !destroyed)
          upload(entry, data, generation);
      })
      .catch((error: unknown) => {
        if (entry.generation === generation && !destroyed) {
          entry.state = 'error';
          entry.error =
            error instanceof Error && error.message === 'size'
              ? t.tooLarge
              : t.invalid;
        }
      })
      .finally(() => {
        decoding = false;
        pump();
        finishBatches();
      });
  }
  function cancel(entry: Entry) {
    entry.generation++;
    entry.state = 'cancelled';
    revoke(entry);
    entry.xhr?.abort();
    pump();
  }
  function retry(entry: Entry) {
    entry.generation++;
    revoke(entry);
    entry.error = '';
    entry.progress = 0;
    entry.state = 'queued';
    entry.batch = nextBatch++;
    pump();
  }
  onDestroy(() => {
    destroyed = true;
    for (const entry of entries) {
      entry.xhr?.abort();
      revoke(entry);
    }
  });
</script>

<div class="flex min-w-0 flex-col gap-md">
  <div
    class:dragging
    class="flex flex-col items-start gap-sm rounded-md border border-rule bg-surface-sunken p-md"
    ondragenter={(event) => {
      if (event.dataTransfer?.types.includes('Files')) {
        event.preventDefault();
        dragging = true;
      }
    }}
    ondragleave={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null))
        dragging = false;
    }}
    ondragover={(event) => {
      if (event.dataTransfer?.types.includes('Files')) {
        event.preventDefault();
        dragging = true;
      }
    }}
    ondrop={(event) => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      dragging = false;
      add(event.dataTransfer.files);
    }}
    role="group"
    aria-label={t.title}
  >
    <p>{t.help}</p>
    <p class="text-body-sm text-muted">{t.formats}</p>
    {#if notice}<p role="status">{notice}</p>{/if}
    <input
      bind:this={input}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
      {multiple}
      hidden
      tabindex="-1"
      onchange={() => {
        if (input.files) add(input.files);
        input.value = '';
      }}
    />
    <Button type="button" onclick={() => input.click()}>{t.choose}</Button>
  </div>
  <ul class="flex min-w-0 flex-col gap-sm">
    {#each entries as entry (entry.id)}
      <li
        class="flex min-w-0 flex-wrap items-start justify-between gap-md rounded-md border border-rule p-md"
      >
        {#if entry.preview}<img
            src={entry.preview}
            alt=""
            class="h-2xl w-2xl shrink-0 rounded-md object-cover"
          />{/if}
        <div class="min-w-0 flex-1">
          <p class="break-all text-label-md">{entry.file.name}</p>
          <p class="text-body-sm" aria-live="polite">
            {#if entry.state === 'error'}<TriangleAlert
                aria-hidden="true"
                class="inline size-md text-error"
              />
              {entry.error}{:else if entry.state === 'unconfirmed'}{t.unconfirmed}
              {entry.sentName}{:else}{t[entry.state]}{/if}
          </p>
          {#if entry.state === 'uploading'}
            <div class="flex items-center gap-sm">
              <Progress
                value={entry.progress}
                aria-label={`${t.progress}: ${entry.file.name}`}
                aria-valuetext={`${entry.progress}%`}
              /><span class="text-body-sm">{entry.progress}%</span>
            </div>
          {/if}
        </div>
        {#if (entry.state === 'done' || entry.state === 'cancelled' || entry.state === 'unconfirmed') && completed.has(entry.batch)}<Button
            variant="outline"
            type="button"
            onclick={() => {
              revoke(entry);
              entries = entries.filter((item) => item.id !== entry.id);
            }}
          >
            {t.remove}
          </Button>{:else if entry.state === 'error'}<Button
            variant="outline"
            type="button"
            disabled={!completed.has(entry.batch)}
            onclick={() => retry(entry)}
          >
            {t.retry}
          </Button>{:else if entry.state !== 'done' && entry.state !== 'cancelled' && entry.state !== 'unconfirmed'}<Button
            variant="outline"
            type="button"
            onclick={() => cancel(entry)}
          >
            {t.cancel}
          </Button>{/if}
      </li>
    {/each}
  </ul>
</div>

<style>
  .dragging {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }
</style>
