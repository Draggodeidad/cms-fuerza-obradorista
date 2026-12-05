<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { page } from '$app/state';
  import { beforeNavigate, goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import SessionExpiredDialog from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  import { createApi, call, type ApiFailure } from '$lib/api-client';
  import type {
    AlbumDetail,
    AlbumPhoto,
    UpdateAlbumInput,
    AlbumTransition,
  } from '@fo/shared/schemas/albums';
  import type { MediaItem } from '@fo/shared/dto';
  import { albumEditorText as t } from '@fo/shared/ui-text/album-editor';
  import { eventDateToUtc, utcToLocal } from '$lib/format';
  import { Button } from '$lib/components/ui/button';
  import Uploader from '$lib/components/admin/media/uploader.svelte';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import MediaEdit from '$lib/components/admin/media-picker/media-edit.svelte';
  import Reorder from '$lib/components/admin/reorder/reorder.svelte';
  import Requirements from '$lib/components/admin/editorial/requirements.svelte';
  import Transitions from '$lib/components/admin/editorial/transitions.svelte';
  import SlugField from '$lib/components/admin/editorial/slug-field.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import ConflictDialog from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import UnsavedBar from '$lib/components/admin/dialogs/unsaved-bar.svelte';
  import {
    takePublishMissing,
    type Missing,
  } from '$lib/components/admin/posts-list/publish-handoff';
  import { toast } from '$lib/components/admin/toaster';

  const api = createApi(fetch);
  const id = page.params.id ?? '';
  let album = $state<AlbumDetail | null>(null);
  let loading = $state(true),
    error = $state(''),
    picker = $state(false),
    uploading = $state(false);
  let title = $state(''),
    slug = $state(''),
    description = $state(''),
    date = $state(''),
    location = $state('');
  let baseline = $state('');
  let albumRevision = 0;
  let loadSequence = 0;
  let missing = $state<Missing[]>([]),
    conflict = $state(false),
    conflictMessage = $state(''),
    deleteOpen = $state(false),
    removeOpen = $state(false);
  let removing = $state(''),
    editing = $state<MediaItem | null>(null),
    editOpen = $state(false),
    busy = $state(false);
  let captions = $state<Record<string, string>>({});
  let captionStates = $state<Record<string, string>>({});
  let queue = Promise.resolve();
  let session = $state(false);
  let slugError = $state('');
  let fieldErrors = $state<Record<string, string>>({});
  let detailsOpen = $state(true);
  let uploadRegion = $state<HTMLElement>();
  let stale = $state<StaleContent[]>([]);
  const fields = () =>
    JSON.stringify({ title, slug, description, date, location });
  let dirty = $derived(fields() !== baseline && !!album);
  function snapshot(value: AlbumDetail) {
    return JSON.stringify({
      title: value.title,
      slug: value.slug,
      description: value.description,
      date: value.eventDate ? utcToLocal(value.eventDate).slice(0, 10) : '',
      location: value.location ?? '',
    });
  }
  function hydrate(value: AlbumDetail) {
    title = value.title;
    slug = value.slug;
    description = value.description;
    date = value.eventDate ? utcToLocal(value.eventDate).slice(0, 10) : '';
    location = value.location ?? '';
    baseline = fields();
  }
  function accept(value: AlbumDetail) {
    albumRevision++;
    const prior = album;
    captions = Object.fromEntries(
      value.photos.map((photo) => {
        const old = prior?.photos.find((item) => item.id === photo.id);
        return [
          photo.id,
          old && captions[photo.id] !== old.caption
            ? (captions[photo.id] ?? photo.caption)
            : photo.caption,
        ];
      }),
    );
    album = value;
  }
  type PageFailure = ApiFailure & { requestId?: string | null };
  type PageResult<T> =
    { ok: true; data: T } | { ok: false; error: PageFailure };
  async function callWithRequestId<T>(
    promise: Promise<{
      ok: boolean;
      status: number;
      headers: Headers;
      json(): Promise<unknown>;
    }>,
  ): Promise<PageResult<T>> {
    let response;
    try {
      response = await promise;
    } catch {
      return call<T>(promise as Parameters<typeof call<T>>[0]);
    }
    const result = await call<T>(
      Promise.resolve(response) as Parameters<typeof call<T>>[0],
    );
    return result.ok
      ? result
      : {
          ok: false,
          error: {
            ...result.error,
            requestId: response.headers.get('x-request-id'),
          },
        };
  }
  function message(failure: PageFailure) {
    if (failure.kind === 'session-expired') session = true;
    if (failure.kind === 'api')
      return failure.requestId
        ? `${failure.message} (${failure.requestId})`
        : failure.message;
    if (failure.kind !== 'session-expired' && failure.requestId)
      return `${t.error} (${failure.requestId})`;
    return t.error;
  }
  async function load(reset = true) {
    const sequence = ++loadSequence;
    const revision = albumRevision;
    loading = !album;
    error = '';
    const result = await callWithRequestId<AlbumDetail>(
      api.api.admin.albums[':id'].$get({ param: { id }, query: {} }),
    );
    if (sequence !== loadSequence || revision !== albumRevision) return;
    loading = false;
    if (!result.ok) {
      error = message(result.error);
      return;
    }
    accept(result.data);
    if (reset) hydrate(result.data);
  }
  function serial(work: () => Promise<void>) {
    queue = queue.then(work, work);
    return queue;
  }
  async function apply(result: PageResult<AlbumDetail>) {
    if (result.ok) {
      accept(result.data);
      return true;
    }
    error = message(result.error);
    if (
      result.error.kind === 'api' &&
      result.error.code === 'VALIDATION_ERROR' &&
      Array.isArray(result.error.details)
    ) {
      const issues = result.error.details.filter(
        (issue): issue is { path: string[]; message: string } =>
          typeof issue === 'object' &&
          issue !== null &&
          Array.isArray(issue.path) &&
          typeof issue.path[0] === 'string' &&
          typeof issue.message === 'string',
      );
      fieldErrors = Object.fromEntries(
        issues.map((issue) => [issue.path[0], issue.message]),
      );
      const key = issues[0]?.path[0];
      if (key) {
        detailsOpen = true;
        await tick();
        document.getElementById(`album-${key}`)?.focus();
      }
      if (fieldErrors.slug) slugError = fieldErrors.slug;
    }
    if (result.error.kind === 'api' && result.error.code === 'SLUG_TAKEN') {
      slugError = result.error.message;
      detailsOpen = true;
      await tick();
      document.getElementById('album-slug')?.focus();
    }
    if (result.error.kind === 'api' && result.error.code === 'EDIT_CONFLICT') {
      conflict = true;
      conflictMessage = message(result.error);
      await load(false);
    }
    return false;
  }
  function saveData() {
    return serial(async () => {
      if (!album) return;
      slugError = '';
      fieldErrors = {};
      const old = JSON.parse(baseline) as {
        title: string;
        slug: string;
        description: string;
        date: string;
        location: string;
      };
      const json: UpdateAlbumInput = { updatedAt: album.updatedAt };
      if (title !== old.title) json.title = title;
      if (slug !== old.slug) json.slug = slug;
      if (description !== old.description) json.description = description;
      if (date !== old.date)
        json.eventDate = date ? eventDateToUtc(date) : null;
      if (location !== old.location) json.location = location || null;
      busy = true;
      const result = await callWithRequestId<AlbumDetail>(
        api.api.admin.albums[':id'].$patch({ param: { id }, query: {}, json }),
      );
      busy = false;
      if (await apply(result)) {
        if (album) baseline = snapshot(album);
        toast.success(t.saved);
      }
    });
  }
  function add(ids: string[]) {
    if (!ids.length) return;
    void serial(async () => {
      const result = await callWithRequestId<AlbumDetail>(
        api.api.admin.albums[':id'].photos.$post({
          param: { id },
          query: {},
          json: { mediaIds: ids },
        }),
      );
      if (await apply(result)) toast.success(t.added);
    });
  }
  async function reorder(ids: string[]) {
    await serial(async () => {
      if (!album) return;
      const current = album.photos.map((photo) => photo.id);
      const order = [
        ...ids.filter((photoId) => current.includes(photoId)),
        ...current.filter((photoId) => !ids.includes(photoId)),
      ];
      const result = await callWithRequestId<AlbumDetail>(
        api.api.admin.albums[':id'].photos.order.$patch({
          param: { id },
          query: {},
          json: { mediaIds: order },
        }),
      );
      if (!(await apply(result))) throw new Error(t.error);
    });
  }
  function caption(photo: AlbumPhoto) {
    if (captions[photo.id] === photo.caption) return;
    void serial(async () => {
      captionStates[photo.id] = t.saving;
      const sent = captions[photo.id] ?? '';
      const result = await callWithRequestId<AlbumDetail>(
        api.api.admin.albums[':id'].photos[':mediaId'].$patch({
          param: { id, mediaId: photo.id },
          query: {},
          json: { caption: sent },
        }),
      );
      const success = await apply(result);
      if (success && captions[photo.id] === sent && result.ok)
        captions[photo.id] =
          result.data.photos.find((item) => item.id === photo.id)?.caption ??
          sent;
      captionStates[photo.id] = success ? t.captionSaved : t.error;
    });
  }
  function cover(mediaId: string) {
    void serial(async () => {
      if (!album) return;
      await apply(
        await callWithRequestId<AlbumDetail>(
          api.api.admin.albums[':id'].$patch({
            param: { id },
            query: {},
            json: { coverMediaId: mediaId, updatedAt: album.updatedAt },
          }),
        ),
      );
    });
  }
  function remove() {
    removeOpen = false;
    const mediaId = removing;
    void serial(async () => {
      if (!album || !album.photos.some((photo) => photo.id === mediaId)) return;
      if (album.status === 'published' && album.photos.length === 1) {
        error = t.lastPhoto;
        return;
      }
      const result = await callWithRequestId<AlbumDetail>(
        api.api.admin.albums[':id'].photos[':mediaId'].$delete({
          param: { id, mediaId },
          query: {},
          json: {},
        }),
      );
      if (await apply(result)) toast.success(t.removed);
    });
  }
  async function transition(action: AlbumTransition) {
    let failure: {
      code: string;
      message: string;
      details?: { missing?: Missing[] };
    } | null = null;
    await serial(async () => {
      const route = api.api.admin.albums[':id'];
      const options = { param: { id }, query: {}, json: {} };
      const result = await callWithRequestId<AlbumDetail>(
        action === 'publish'
          ? route.publish.$post(options)
          : action === 'unpublish'
            ? route.unpublish.$post(options)
            : action === 'archive'
              ? route.archive.$post(options)
              : route.restore.$post(options),
      );
      if (result.ok) accept(result.data);
      else if (result.error.kind === 'api')
        failure = {
          code: result.error.code,
          message: message(result.error),
          details: result.error.details as { missing?: Missing[] },
        };
      else failure = { code: 'ERROR', message: message(result.error) };
    });
    return failure;
  }
  async function deleteAlbum() {
    const result = await callWithRequestId<void>(
      api.api.admin.albums[':id'].$delete({
        param: { id },
        query: {},
        json: {},
      }),
    );
    if (result.ok) {
      baseline = fields();
      toast.success(t.deleted);
      await goto(resolve('/admin/(session)/(panel)/(gated)/galeria'));
    } else error = message(result.error);
  }
  beforeNavigate((navigation) => {
    if (dirty && !confirm(t.unsaved)) navigation.cancel();
  });
  async function openUpload() {
    uploading = true;
    await tick();
    uploadRegion?.querySelector<HTMLInputElement>('input[type=file]')?.click();
  }
  onMount(() => {
    detailsOpen = !window.matchMedia('(max-width: 47.999rem)').matches;
    const requirementsClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest('a[href^="#alt-"]');
      if (!link) return;
      const mediaId = link.getAttribute('href')?.slice(5);
      const photo = album?.photos.find((entry) => entry.id === mediaId);
      if (photo) {
        event.preventDefault();
        event.stopPropagation();
        editing = photo;
        editOpen = true;
      }
    };
    document.addEventListener('click', requirementsClick, true);
    missing = takePublishMissing(id);
    void load();
    const unload = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener('beforeunload', unload);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', requirementsClick, true);
    };
  });
</script>

<h1 class="text-ui-title">{t.heading}</h1>
{#if loading}<p role="status">{t.loading}</p>{:else if !album}<p
    role="alert"
    class="flex items-center gap-sm text-error"
  >
    <CircleAlert aria-hidden="true" />{error || t.failed}
  </p>
  <Button onclick={() => void load()}>{t.retry}</Button>{:else}
  <div class="grid gap-lg pb-4xl">
    {#if error}<p role="alert" class="flex items-center gap-sm text-error">
        <CircleAlert aria-hidden="true" />{error}
      </p>{/if}
    <Requirements
      {missing}
      target={(item) =>
        item.field === 'photos' ? 'album-photos' : `alt-${item.mediaId}`}
    />
    <Transitions
      status={album.status}
      kind="album"
      name={album.title}
      {transition}
      onrequirements={(value) => (missing = value)}
      onreload={() => void load(false)}
      changes={fields()}
    />
    <details class="rounded-md border border-rule p-md" bind:open={detailsOpen}>
      <summary class="cursor-pointer text-ui-section">{t.data}</summary>
      <div class="mt-md grid gap-md">
        <label class="grid gap-sm">
          {t.title}<input
            id="album-title"
            aria-invalid={!!fieldErrors.title}
            aria-describedby="album-title-error"
            class="min-h-touch-target rounded-md border border-rule p-sm"
            bind:value={title}
            maxlength="300"
          /><span id="album-title-error" class="text-error">
            {#if fieldErrors.title}<CircleAlert
                aria-hidden="true"
              />{fieldErrors.title}{/if}
          </span>
        </label>
        <SlugField
          error={slugError}
          id="album-slug"
          bind:value={slug}
          {title}
          kind="album"
          published={album.status === 'published'}
        />
        <label class="grid gap-sm">
          {t.description}<textarea
            id="album-description"
            aria-invalid={!!fieldErrors.description}
            aria-describedby="album-description-error"
            class="rounded-md border border-rule p-sm"
            bind:value={description}
            maxlength="10000"></textarea><span
            id="album-description-error"
            class="text-error"
          >
            {#if fieldErrors.description}<CircleAlert
                aria-hidden="true"
              />{fieldErrors.description}{/if}
          </span>
        </label>
        <label class="grid gap-sm">
          {t.date}<input
            type="date"
            id="album-eventDate"
            aria-invalid={!!fieldErrors.eventDate}
            aria-describedby="album-date-error"
            class="min-h-touch-target rounded-md border border-rule p-sm"
            bind:value={date}
          /><span id="album-date-error" class="text-error">
            {#if fieldErrors.eventDate}<CircleAlert
                aria-hidden="true"
              />{fieldErrors.eventDate}{/if}
          </span>
        </label>
        <label class="grid gap-sm">
          {t.location}<input
            id="album-location"
            aria-invalid={!!fieldErrors.location}
            aria-describedby="album-location-error"
            class="min-h-touch-target rounded-md border border-rule p-sm"
            bind:value={location}
            maxlength="500"
          /><span id="album-location-error" class="text-error">
            {#if fieldErrors.location}<CircleAlert
                aria-hidden="true"
              />{fieldErrors.location}{/if}
          </span>
        </label>
        <Button disabled={!dirty || busy} onclick={() => void saveData()}>
          {t.save}
        </Button>
      </div>
    </details>
    <UnsavedBar {dirty} />
    <div class="fixed-upload">
      <Button onclick={() => void openUpload()}>{t.upload}</Button>
    </div>
    <section id="album-photos" tabindex="-1" class="grid gap-md">
      <h2 class="text-ui-section">{t.photos}</h2>
      <div class="flex flex-wrap gap-sm">
        <Button onclick={() => void openUpload()}>
          {t.upload}
        </Button><Button variant="outline" onclick={() => (picker = true)}>
          {t.library}
        </Button>
      </div>
      {#if uploading}<div bind:this={uploadRegion}>
          <Uploader
            onsessionexpired={() => (session = true)}
            onbatchend={(batch) => add(batch.uploaded.map((item) => item.id))}
          />
        </div>{/if}
      {#if !album.photos.length}<p>{t.empty}</p>{:else}
        <div class="album-grid">
          <Reorder
            items={album.photos}
            save={reorder}
            label={(photo) => photo.altText || photo.originalName || t.photos}
            grid
          >
            {#snippet children(photo)}
              <div class="grid min-w-0 gap-sm">
                <img
                  src={photo.thumbUrl}
                  alt={photo.altText}
                  class="aspect-square w-full object-cover"
                  loading="lazy"
                />
                {#if album?.coverMediaId === photo.id}<span>
                    {t.currentCover}
                  </span>{/if}
                <label class="grid gap-sm">
                  {t.caption}<textarea
                    class="w-full rounded-md border border-rule p-sm"
                    maxlength="2000"
                    bind:value={captions[photo.id]}
                    onblur={() => caption(photo)}></textarea>
                </label>
                <Button variant="outline" onclick={() => caption(photo)}>
                  {t.saveCaption}
                </Button><span role="status">
                  {captionStates[photo.id] ?? ''}
                </span>
                <Button
                  variant="outline"
                  onclick={() => cover(photo.id)}
                  disabled={album?.coverMediaId === photo.id}
                >
                  {t.cover}
                </Button>
                <Button
                  id={`alt-${photo.id}`}
                  variant="outline"
                  onclick={() => {
                    editing = photo;
                    editOpen = true;
                  }}
                >
                  {t.editAlt}
                </Button>
                <Button
                  variant="outline"
                  disabled={album?.status === 'published' &&
                    album.photos.length === 1}
                  onclick={() => {
                    removing = photo.id;
                    removeOpen = true;
                  }}
                >
                  {t.remove}
                </Button>
                {#if album?.status === 'published' && album.photos.length === 1}<p
                    class="text-body-sm"
                  >
                    {t.lastPhoto}
                  </p>{/if}
              </div>
            {/snippet}
          </Reorder>
        </div>
      {/if}
    </section>
    {#if page.data.user.role === 'admin'}<Button
        variant="destructive"
        onclick={() => (deleteOpen = true)}
      >
        {t.delete}
      </Button>{/if}
  </div>
  <MediaPicker
    bind:open={picker}
    multiple
    exclude={album.photos.map((photo) => photo.id)}
    userId={page.data.user.id}
    isAdmin={page.data.user.role === 'admin'}
    onselect={(items) => add(items.map((item) => item.id))}
  />
  {#if editing}<MediaEdit
      bind:open={editOpen}
      item={editing}
      userId={page.data.user.id}
      onupdated={(_item, uses) => {
        stale = uses;
        void load(false);
      }}
      onreload={() => void load(false)}
    />{/if}
  <ConfirmDialog
    bind:open={removeOpen}
    title={t.remove}
    description={t.removeConfirm}
    confirmLabel={t.remove}
    onconfirm={remove}
  />
  <DestructiveDialog
    bind:open={deleteOpen}
    title={t.delete}
    description={t.deleteDescription}
    name={album.title}
    confirmLabel={t.delete}
    onconfirm={() => void deleteAlbum()}
  />
  {#if stale.length}<StaleNotice
      items={stale}
      isAdmin={page.data.user.role === 'admin'}
      onclose={() => (stale = [])}
      onsessionexpired={() => (session = true)}
      onupdated={(items) =>
        (stale = stale.filter(
          (item) =>
            !items.some(
              (updated) => updated.id === item.id && updated.type === item.type,
            ),
        ))}
    />{/if}
  <SessionExpiredDialog
    bind:open={session}
    userId={page.data.user.id}
    resourceKey={`album-${id}`}
    value={{ title, slug, description, date, location }}
  />
  <ConflictDialog
    bind:open={conflict}
    changes={fields()}
    message={conflictMessage}
    onreload={() => void load(false)}
  />
{/if}

<style>
  .fixed-upload {
    display: none;
  }
  @media (max-width: 47.999rem) {
    .fixed-upload {
      display: block;
      position: fixed;
      bottom: 0;
      inset-inline: 0;
      z-index: 20;
      padding: var(--spacing-md);
      background: var(--color-surface);
    }
    .album-grid :global([role='list']) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .album-grid :global([role='listitem'] > div:first-child) {
      display: block;
    }
  }
</style>
