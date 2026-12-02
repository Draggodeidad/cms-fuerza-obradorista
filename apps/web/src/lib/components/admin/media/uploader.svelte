<script lang="ts">
  import { onDestroy } from 'svelte';
  import Preview from './preview.svelte';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { Button } from '$lib/components/ui/button';
  import { mapFailure, type ApiFailure } from '$lib/api-client';
  import { hc } from 'hono/client';
  import type { AppType } from '@fo/server';
  import { uploadText as t } from '@fo/shared/ui-text/upload';
  import type { MediaItem } from '@fo/shared/dto';
  import { compressImage, type CompressedImage } from './compress';

  let { onuploaded }: { onuploaded?: (item: MediaItem) => void } = $props();
  type State =
    'queued' | 'compressing' | 'uploading' | 'done' | 'error' | 'cancelled';
  type Entry = {
    id: number;
    file: File;
    state: State;
    progress: number;
    error: string;
    xhr?: XMLHttpRequest;
    generation: number;
    preview?: ImageData;
  };
  let entries = $state<Entry[]>([]);
  let input: HTMLInputElement;
  let nextId = 0;
  let decoding = false;
  let active = 0;
  let destroyed = false;

  function add(files: FileList | File[]) {
    entries.push(
      ...Array.from(files, (file) => ({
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
    return t.unexpected;
  }
  function upload(entry: Entry, data: CompressedImage, generation: number) {
    active++;
    entry.preview = data.preview;
    entry.state = 'uploading';
    const xhr = new XMLHttpRequest();
    entry.xhr = xhr;
    const form = new FormData();
    const ext = data.image.type === 'image/webp' ? 'webp' : 'jpg';
    form.append('image', data.image, `imagen.${ext}`);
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
        try {
          const item = JSON.parse(xhr.responseText) as MediaItem;
          entry.state = 'done';
          entry.progress = 100;
          onuploaded?.(item);
        } catch {
          entry.state = 'error';
          entry.error = t.unexpected;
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
        entry.error = message(mapFailure(xhr.status, headers, body).error);
        entry.state = 'error';
      }
    };
    xhr.onerror = () => {
      if (entry.generation === generation && !destroyed) {
        entry.error = t.network;
        entry.state = 'error';
      }
    };
    xhr.onloadend = () => {
      active--;
      delete entry.xhr;
      if (!destroyed) pump();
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
      });
  }
  function cancel(entry: Entry) {
    entry.generation++;
    entry.state = 'cancelled';
    entry.xhr?.abort();
    pump();
  }
  function retry(entry: Entry) {
    entry.generation++;
    entry.error = '';
    entry.progress = 0;
    entry.state = 'queued';
    pump();
  }
  onDestroy(() => {
    destroyed = true;
    for (const entry of entries) entry.xhr?.abort();
  });
</script>

<div class="flex min-w-0 flex-col gap-md">
  <div
    class="flex flex-col items-start gap-sm rounded-md border border-rule bg-surface-sunken p-md"
    ondragover={(event) => event.preventDefault()}
    ondrop={(event) => {
      event.preventDefault();
      add(event.dataTransfer?.files ?? []);
    }}
    role="group"
    aria-label={t.title}
  >
    <p>{t.help}</p>
    <input
      bind:this={input}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
      multiple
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
        {#if entry.preview}<Preview image={entry.preview} />{/if}
        <div class="min-w-0 flex-1">
          <p class="break-all text-label-md">{entry.file.name}</p>
          <p class="text-body-sm" aria-live="polite">
            {#if entry.state === 'error'}<TriangleAlert
                aria-hidden="true"
                class="inline size-md text-error"
              />
              {entry.error}{:else}{t[entry.state]}{/if}
          </p>
          {#if entry.state === 'uploading'}<progress
              class="w-full max-w-full"
              aria-label={`${t.progress}: ${entry.file.name}`}
              value={entry.progress}
              max="100"
            >
              {entry.progress}%
            </progress>{/if}
        </div>
        {#if entry.state === 'error'}<Button
            variant="outline"
            type="button"
            onclick={() => retry(entry)}
          >
            {t.retry}
          </Button>{:else if entry.state !== 'done' && entry.state !== 'cancelled'}<Button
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
