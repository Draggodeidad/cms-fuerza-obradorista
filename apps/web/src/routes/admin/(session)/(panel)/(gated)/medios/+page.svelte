<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { onDestroy } from 'svelte';
  import { call, createApi, type ApiFailure } from '$lib/api-client';
  import { normalizePagination } from '$lib/components/admin/data-table/pagination';
  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import { Input } from '$lib/components/ui/input';
  import * as Sheet from '$lib/components/ui/sheet';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Select from '$lib/components/ui/select';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import EmptyState from '$lib/components/admin/base/empty-state.svelte';
  import Uploader from '$lib/components/admin/media/uploader.svelte';
  import MediaEdit from '$lib/components/admin/media-picker/media-edit.svelte';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import { toast } from '$lib/components/admin/toaster';
  import { formatDate, formatFileSize } from '$lib/format';
  import { dataTableText as dt } from '@fo/shared/ui-text/data-table';
  import { mediaLibraryText as t } from '@fo/shared/ui-text/media-library';
  import {
    mediaUsageSchema,
    type MediaUsage,
    type StaleContent,
  } from '@fo/shared/schemas/media';
  import type { MediaItem } from '@fo/shared/dto';
  import { z } from 'zod';

  let rows = $state<MediaItem[]>([]),
    total = $state(0),
    shownPage = $state(1),
    shownSize = $state(20);
  let loading = $state(true),
    loaded = $state(false),
    revision = $state(0);
  let error = $state(''),
    detailError = $state(''),
    missingError = $state(''),
    usageError = $state('');
  let selected = $state<MediaItem | null>(null),
    usages = $state<MediaUsage[]>([]),
    usageLoading = $state(false);
  let detailOpen = $state(false),
    uploadOpen = $state(false),
    editOpen = $state(false),
    destructive = $state(false),
    deleting = $state(false);
  let deleteTarget = $state<{
    id: string;
    name: string;
    sequence: number;
  } | null>(null);
  let stale = $state<StaleContent[]>([]),
    showStale = $state(false);
  let sequence = 0,
    detailSequence = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let search = $derived(page.url.searchParams.get('q') ?? '');
  const params = $derived(page.url.searchParams.toString());
  const isAdmin = $derived(page.data.user.role === 'admin');
  const mediaId = $derived(page.url.searchParams.get('media'));
  const editorSettings = $derived(
    stale.filter((item) => item.type !== 'post_content'),
  );
  const noticeItems = $derived(
    isAdmin ? stale : stale.filter((item) => item.type === 'post_content'),
  );
  function apiRequest() {
    let requestId: string | null = null;
    const api = createApi(async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id');
      return response;
    });
    return { api, id: () => requestId };
  }
  function message(failure: ApiFailure, id: string | null) {
    const text =
      failure.kind === 'api' || failure.kind === 'auth'
        ? failure.message
        : t.error;
    return `${text}${id ? ` (${t.requestId}: ${id})` : ''}`;
  }
  function session(failure: ApiFailure) {
    if (failure.kind === 'session-expired') {
      void goto(
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        `${resolve('/admin/login')}?redirectTo=${encodeURIComponent(page.url.pathname + page.url.search)}`,
      );
      return true;
    }
    return failure.kind === 'gate';
  }
  function navigate(values: Record<string, string | null>, replace = true) {
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    void goto(url, { replace, reset: false });
  }
  $effect(() => {
    void revision;
    void load(params);
  });
  $effect(() => {
    void openId(mediaId);
  });
  onDestroy(() => clearTimeout(timer));
  async function load(query: string) {
    const current = ++sequence,
      p = new URLSearchParams(query),
      normalized = normalizePagination(p);
    loading = true;
    error = '';
    const corrections: Record<string, string | null> = {};
    if (p.has('page') && p.get('page') !== String(normalized.page))
      corrections.page = String(normalized.page);
    if (p.has('pageSize') && p.get('pageSize') !== String(normalized.pageSize))
      corrections.pageSize = String(normalized.pageSize);
    if ((p.get('q')?.length ?? 0) > 200) corrections.q = null;
    if (Object.keys(corrections).length) {
      navigate(corrections);
      return;
    }
    const { api, id } = apiRequest();
    const result = await call(
      api.api.admin.media.$get({
        query: {
          page: String(normalized.page),
          pageSize: String(normalized.pageSize),
          ...(p.get('q') ? { q: p.get('q')! } : {}),
        },
      }),
    );
    if (current !== sequence) return;
    if (!result.ok) {
      if (!session(result.error)) error = message(result.error, id());
      loading = false;
      return;
    }
    const pages = Math.max(
      1,
      Math.ceil(result.data.total / normalized.pageSize),
    );
    if (normalized.page > pages) {
      navigate({ page: String(pages) });
      return;
    }
    rows = result.data.items;
    total = result.data.total;
    shownPage = result.data.page;
    shownSize = result.data.pageSize;
    loaded = true;
    loading = false;
  }
  async function openId(idValue: string | null) {
    const current = ++detailSequence;
    destructive = false;
    deleteTarget = null;
    deleting = false;
    if (!idValue) {
      detailOpen = false;
      selected = null;
      missingError = '';
      return;
    }
    detailOpen = true;
    selected = null;
    detailError = '';
    missingError = '';
    usageError = '';
    usages = [];
    const { api, id } = apiRequest();
    const result = await call(
      api.api.admin.media[':id'].$get({ param: { id: idValue }, query: {} }),
    );
    if (current !== detailSequence) return;
    if (!result.ok) {
      if (!session(result.error)) {
        if (result.error.kind === 'api' && result.error.code === 'NOT_FOUND') {
          detailOpen = false;
          missingError = message(result.error, id());
        } else detailError = message(result.error, id());
      }
      return;
    }
    selected = result.data;
    await loadUsage(idValue, current);
  }
  async function loadUsage(idValue: string, current = detailSequence) {
    usageLoading = true;
    usageError = '';
    const { api, id } = apiRequest();
    const result = await call(
      api.api.admin.media[':id'].usage.$get({
        param: { id: idValue },
        query: {},
      }),
    );
    if (current !== detailSequence) return;
    usageLoading = false;
    if (!result.ok) {
      if (!session(result.error)) usageError = message(result.error, id());
      return;
    }
    usages = result.data;
  }
  function isCurrent(id: string, current: number) {
    return (
      current === detailSequence &&
      detailOpen &&
      mediaId === id &&
      selected?.id === id
    );
  }
  async function prepareDelete() {
    if (!selected) return;
    const target = {
      id: selected.id,
      name: selected.originalName ?? t.unnamed,
      sequence: detailSequence,
    };
    await loadUsage(target.id, target.sequence);
    if (!isCurrent(target.id, target.sequence)) return;
    if (!usageError && !usages.length) {
      deleteTarget = target;
      destructive = true;
    }
  }
  async function remove(target: {
    id: string;
    name: string;
    sequence: number;
  }) {
    if (deleting || !isCurrent(target.id, target.sequence)) return;
    deleting = true;
    const { api, id } = apiRequest();
    const result = await call(
      api.api.admin.media[':id'].$delete({
        param: { id: target.id },
        query: {},
      }),
    );
    if (!isCurrent(target.id, target.sequence)) return;
    deleting = false;
    if (!result.ok) {
      if (session(result.error)) return;
      if (result.error.kind === 'api' && result.error.code === 'MEDIA_IN_USE') {
        const parsed = z
          .array(mediaUsageSchema)
          .safeParse(result.error.details);
        if (parsed.success) usages = parsed.data;
      }
      usageError = message(result.error, id());
      return;
    }
    toast.success(t.deleted);
    navigate({
      media: null,
      ...(rows.length === 1 && shownPage > 1
        ? { page: String(shownPage - 1) }
        : {}),
    });
    revision++;
  }
  function usageLink(item: MediaUsage) {
    if (item.type.startsWith('post_')) return `/admin/notas/${item.id}`;
    if (item.type.startsWith('album_')) return `/admin/galeria/${item.id}`;
    return isAdmin ? '/admin/sitio' : null;
  }
  async function copy() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(
        new URL(selected.url, location.origin).href,
      );
      toast.success(t.copied);
    } catch {
      toast.error(t.copyError);
    }
  }
</script>

<div class="grid min-w-0 gap-lg">
  <div class="flex flex-wrap items-center justify-between gap-md">
    <h1 class="text-ui-title">{t.title}</h1>
    <Button onclick={() => (uploadOpen = true)}>{t.upload}</Button>
  </div>
  <label class="grid gap-xs text-label-sm">
    {t.search}<Input
      type="search"
      maxlength={200}
      value={search}
      oninput={(event) => {
        search = event.currentTarget.value;
        clearTimeout(timer);
        timer = setTimeout(
          () => navigate({ q: search.trim() || null, page: null }),
          350,
        );
      }}
    />
  </label>
  <section aria-label={t.grid} aria-busy={loading} class="relative min-w-0">
    {#if loading && loaded}<span
        role="status"
        class="absolute right-0 top-0 z-10 rounded-md bg-surface p-xs"
      >
        {t.refreshing}
      </span>{/if}
    {#if loading && !loaded}<div
        role="status"
        class="grid grid-cols-2 gap-md md:grid-cols-4"
      >
        <span class="sr-only">
          {t.loading}
        </span>{#each Array.from({ length: 8 }, (_, i) => i) as i (i)}<div
            class="aspect-square rounded-md border border-rule bg-surface"
          ></div>{/each}
      </div>
    {:else if error}<ErrorNotice message={error} onRetry={() => revision++} />
    {:else if !rows.length}<EmptyState
        title={page.url.searchParams.has('q') ? t.noResults : t.empty}
        description=""
      >
        {#snippet actions()}{#if page.url.searchParams.has('q')}<Button
              variant="outline"
              onclick={() => navigate({ q: null, page: null })}
            >
              {t.clear}
            </Button>{/if}{/snippet}
      </EmptyState>
    {:else}<ul class="grid grid-cols-2 gap-md md:grid-cols-4 lg:grid-cols-5">
        {#each rows as item (item.id)}<li class="min-w-0">
            <button
              type="button"
              class="w-full overflow-hidden rounded-md border border-rule text-left focus-visible:outline-focus"
              onclick={() => navigate({ media: item.id }, false)}
            >
              <img
                src={item.thumbUrl}
                alt=""
                class="aspect-square w-full object-cover"
                loading="lazy"
              /><span class="grid gap-xs p-sm">
                <span class="break-words text-label-md">
                  {item.originalName ?? t.unnamed}
                </span>{#if !item.altText.trim()}<Badge variant="archived">
                    {t.noAlt}
                  </Badge>{/if}
              </span>
            </button>
          </li>{/each}
      </ul>{/if}
  </section>
  {#if total > 0 && !error}<div class="grid gap-sm md:flex md:items-end">
      <p class="text-body-sm md:mr-auto" aria-live="polite">
        {dt.range(
          (shownPage - 1) * shownSize + 1,
          (shownPage - 1) * shownSize + rows.length,
          total,
        )}
      </p>
      <div class="grid gap-xs text-label-sm">
        <span>{dt.pageSize}</span><Select.Root
          type="single"
          value={String(shownSize)}
          onValueChange={(value) => navigate({ pageSize: value, page: null })}
        >
          <Select.Trigger aria-label={dt.pageSize}>
            {shownSize}
          </Select.Trigger><Select.Content>
            {#each [...new Set( [10, 20, 50, shownSize] )].sort((a, b) => a - b) as size (size)}<Select.Item
                value={String(size)}
                label={String(size)}
              />{/each}
          </Select.Content>
        </Select.Root>
      </div>
      <div class="flex items-center gap-sm">
        <span class="text-body-sm">
          {dt.page(shownPage, Math.max(1, Math.ceil(total / shownSize)))}
        </span><Button
          variant="outline"
          disabled={loading || shownPage <= 1}
          onclick={() => navigate({ page: String(shownPage - 1) })}
        >
          {dt.previous}
        </Button><Button
          variant="outline"
          disabled={loading || shownPage * shownSize >= total}
          onclick={() => navigate({ page: String(shownPage + 1) })}
        >
          {dt.next}
        </Button>
      </div>
    </div>{/if}
  {#if missingError}<ErrorNotice
      message={missingError}
      onRetry={() => void openId(mediaId)}
    />{/if}
</div>
<Dialog.Root bind:open={uploadOpen}>
  <Dialog.Content fullscreen>
    <Dialog.Header>
      <Dialog.Title>{t.upload}</Dialog.Title><Dialog.Description>
        {t.uploadDescription}
      </Dialog.Description>
    </Dialog.Header><Uploader
      onuploaded={() => {
        toast.success(t.uploaded);
        revision++;
      }}
    />
  </Dialog.Content>
</Dialog.Root>
<Sheet.Root
  open={detailOpen}
  onOpenChange={(open) => {
    if (!open) {
      detailSequence++;
      destructive = false;
      deleteTarget = null;
      deleting = false;
      navigate({ media: null });
    }
  }}
>
  <Sheet.Content class="!w-full overflow-y-auto sm:!w-3/4">
    <Sheet.Header>
      <Sheet.Title>{t.detail}</Sheet.Title><Sheet.Description>
        {t.detailDescription}
      </Sheet.Description>
    </Sheet.Header><Sheet.Body>
      {#if detailError}<ErrorNotice
          message={detailError}
          onRetry={() => void openId(mediaId)}
        />{:else if !selected}<p role="status">{t.loading}</p>{:else}
        <div class="grid min-w-0 gap-md">
          <img
            src={selected.url}
            alt={selected.altText}
            class="max-h-dialog-max w-full rounded-md object-contain"
          />
          <dl class="grid gap-sm">
            <div>
              <dt class="text-label-md">{t.name}</dt>
              <dd class="break-words">{selected.originalName ?? t.unnamed}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.type}</dt>
              <dd>{selected.mimeType}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.dimensions}</dt>
              <dd>{selected.width} × {selected.height}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.size}</dt>
              <dd>{formatFileSize(selected.sizeBytes)}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.date}</dt>
              <dd>{formatDate(selected.createdAt)}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.alt}</dt>
              <dd class="break-words">{selected.altText || t.noAlt}</dd>
            </div>
            <div>
              <dt class="text-label-md">{t.credit}</dt>
              <dd class="break-words">{selected.credit || t.none}</dd>
            </div>
          </dl>
          <div class="flex flex-wrap gap-sm">
            <Button variant="outline" onclick={() => (editOpen = true)}>
              {t.edit}
            </Button><Button variant="outline" onclick={copy}>{t.copy}</Button>
          </div>
          {#if showStale && noticeItems.length}<StaleNotice
              items={noticeItems}
              {isAdmin}
              onclose={() => (showStale = false)}
              onsessionexpired={() => void goto(resolve('/admin/login'))}
              onupdated={(items) =>
                (stale = stale.filter(
                  (entry) =>
                    !items.some(
                      (item) =>
                        item.id === entry.id && item.type === entry.type,
                    ),
                ))}
            />{/if}
          {#if showStale && !isAdmin && editorSettings.length}<aside
              class="grid gap-sm rounded-md border border-rule bg-warning-soft p-md"
            >
              <h3 class="text-ui-section">{t.staleTitle}</h3>
              <p>{t.staleHelp}</p>
              <ul>
                {#each editorSettings as item (item.type + item.id)}<li>
                    {item.title}
                  </li>{/each}
              </ul>
              <p>{t.editorHelp}</p>
              <Button variant="ghost" onclick={() => (showStale = false)}>
                {t.close}
              </Button>
            </aside>{/if}
          <h2 class="text-ui-section">{t.uses}</h2>
          {#if usageError}<ErrorNotice
              message={usageError}
              onRetry={() => selected && void loadUsage(selected.id)}
            />{/if}
          {#if usageLoading}<p role="status">
              {t.loading}
            </p>{:else if usages.length}<ul class="list-inside list-disc">
              {#each usages as item (item.type + item.id)}<li>
                  {#if usageLink(item)}<!-- eslint-disable svelte/no-navigation-without-resolve --><a
                      class="inline-flex min-h-touch-target items-center break-words underline"
                      href={usageLink(item) ?? undefined}
                    >
                      {item.title}
                    </a><!-- eslint-enable svelte/no-navigation-without-resolve -->{:else}{item.title}{/if}
                </li>{/each}
            </ul>
            <p>{t.inUse}</p>{:else if !usageError}<p>{t.noUses}</p>{/if}
          {#if isAdmin}<Button
              variant="destructive"
              disabled={usageLoading ||
                !!usageError ||
                usages.length > 0 ||
                deleting}
              onclick={prepareDelete}
            >
              {t.remove}
            </Button>{/if}
        </div>{/if}
    </Sheet.Body>
  </Sheet.Content>
</Sheet.Root>
{#if selected}<MediaEdit
    bind:open={editOpen}
    item={selected}
    userId={page.data.user.id}
    onupdated={(item, items) => {
      selected = item;
      stale = items;
      showStale = items.length > 0;
      toast.success(t.updated);
      revision++;
    }}
    onreload={(id) => void openId(id)}
  />{/if}
{#if deleteTarget}<DestructiveDialog
    fullscreen
    bind:open={destructive}
    title={t.remove}
    description={t.removeDescription}
    name={deleteTarget.name}
    confirmLabel={t.remove}
    onconfirm={() => {
      const target = deleteTarget;
      destructive = false;
      if (target) void remove(target);
    }}
  />{/if}
