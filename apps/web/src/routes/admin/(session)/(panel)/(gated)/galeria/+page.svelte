<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import {
    call,
    createApi,
    fieldErrors,
    missingRequirements,
    type ApiFailure,
  } from '$lib/api-client';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import * as Select from '$lib/components/ui/select';
  import * as Sheet from '$lib/components/ui/sheet';
  import * as Dialog from '$lib/components/ui/dialog';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import EmptyState from '$lib/components/admin/base/empty-state.svelte';
  import { dataTableText as dt } from '@fo/shared/ui-text/data-table';
  import { createAlbumSchema } from '@fo/shared/schemas/albums';
  import { onDestroy } from 'svelte';
  import { normalizePagination } from '$lib/components/admin/data-table/pagination';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import { toast } from '$lib/components/admin/toaster';
  import {
    savePublishMissing,
    type Missing,
  } from '$lib/components/admin/posts-list/publish-handoff';
  import { buttonVariants } from '$lib/components/ui/button';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import { formatRelativeDate, formatEventDate } from '$lib/format';
  import { albumsListText as t } from '@fo/shared/ui-text/albums-list';
  import { editorialText as editorial } from '@fo/shared/ui-text/editorial';
  import type {
    AlbumSummary,
    AlbumTransition,
  } from '@fo/shared/schemas/albums';
  import ImageIcon from '@lucide/svelte/icons/image';

  let rows = $state<AlbumSummary[]>([]),
    total = $state(0);
  let loading = $state(true),
    error = $state<{ message: string; requestId?: string } | null>(null);
  let busy = $state<string[]>([]),
    selected = $state<AlbumSummary | null>(null);
  let confirm = $state(false),
    destructive = $state(false),
    pending = $state<AlbumTransition | 'delete'>('archive');
  let revision = $state(0);
  let loadSequence = 0;
  const params = $derived(page.url.searchParams.toString());
  $effect(() => {
    void revision;
    void load(params);
  });
  function requestApi() {
    let requestId: string | undefined;
    const api = createApi(async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id') ?? undefined;
      return response;
    });
    return { api, id: () => requestId };
  }
  function failureMessage(failure: ApiFailure) {
    return failure.kind === 'api' || failure.kind === 'auth'
      ? failure.message
      : t.error;
  }
  function handleSession(failure: ApiFailure) {
    if (failure.kind === 'session-expired') {
      const target = `${page.url.pathname}${page.url.search}`;
      void goto(
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        `${resolve('/admin/login')}?redirectTo=${encodeURIComponent(target)}`,
      );
      return true;
    }
    return failure.kind === 'gate';
  }
  async function load(query: string) {
    const sequence = ++loadSequence;
    loading = true;
    error = null;
    const search = new URLSearchParams(query),
      pagination = normalizePagination(search);
    const { api, id } = requestApi();
    const result = await call(
      api.api.admin.albums.$get({
        query: {
          page: String(pagination.page),
          pageSize: String(pagination.pageSize),
          ...(search.get('q') ? { q: search.get('q')! } : {}),
          ...(search.get('status')
            ? {
                status: search.get('status') as
                  'draft' | 'published' | 'archived',
              }
            : {}),
        },
      }),
    );
    if (sequence !== loadSequence) return;
    if (!result.ok) {
      if (handleSession(result.error)) {
        loading = false;
        return;
      }
      if (
        result.error.kind === 'api' &&
        result.error.code === 'VALIDATION_ERROR'
      ) {
        const fields = fieldErrors(result.error.details);
        const url = new URL(page.url.href);
        for (const field of ['q', 'status'])
          if (fields[field]) url.searchParams.delete(field);
        if (url.href !== page.url.href) {
          toast.error(t.invalidFilter);
          // La URL deriva de la URL actual de SvelteKit.
          // eslint-disable-next-line svelte/no-navigation-without-resolve
          await goto(url, { replace: true });
          return;
        }
      }
      error = {
        message: failureMessage(result.error),
        ...(id() ? { requestId: id()! } : {}),
      };
      loading = false;
      return;
    }
    rows = result.data.items;
    total = result.data.total;
    loading = false;
  }
  function reload() {
    revision++;
  }
  function title(row: AlbumSummary) {
    return row.title || t.untitled;
  }
  function choose(row: AlbumSummary, action: AlbumTransition | 'delete') {
    selected = row;
    pending = action;
    if (action === 'unpublish') confirm = true;
    else if (action === 'archive' || action === 'delete') destructive = true;
    else void run(row, action);
  }
  async function run(row: AlbumSummary, action: AlbumTransition | 'delete') {
    if (busy.includes(row.id)) return;
    busy = [...busy, row.id];
    const { api, id } = requestApi();
    const endpoint = api.api.admin.albums[':id'];
    const arg = { param: { id: row.id }, query: {}, json: {} };
    const result =
      action === 'delete'
        ? await call(
            endpoint.$delete({ param: { id: row.id }, query: {}, json: {} }),
          )
        : await call(endpoint[action].$post(arg));
    if (result.ok) {
      toast.success(
        action === 'publish'
          ? t.published
          : action === 'unpublish'
            ? t.unpublished
            : action === 'archive'
              ? t.archived
              : action === 'restore'
                ? t.restored
                : t.deleted,
      );
      const pagination = normalizePagination(page.url.searchParams);
      if (action === 'delete' && rows.length === 1 && pagination.page > 1) {
        const url = new URL(page.url.href);
        url.searchParams.set('page', String(pagination.page - 1));
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        await goto(url);
      } else reload();
    } else if (!handleSession(result.error)) {
      if (
        result.error.kind === 'api' &&
        result.error.code === 'PUBLISH_REQUIREMENTS'
      ) {
        const missing = missingRequirements(result.error.details).filter(
          (item): item is Missing =>
            Object.hasOwn(editorial.fields, item.field),
        );
        savePublishMissing(row.id, missing);
        await goto(
          resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
            id: row.id,
          }),
        );
      } else {
        toast.error(
          `${failureMessage(result.error)}${id() ? ` (${t.requestId}: ${id()})` : ''}`,
        );
        if (
          result.error.kind === 'api' &&
          ['NOT_FOUND', 'INVALID_TRANSITION', 'EDIT_CONFLICT'].includes(
            result.error.code,
          )
        )
          reload();
      }
    }
    busy = busy.filter((id) => id !== row.id);
  }

  let createOpen = $state(false),
    creating = $state(false),
    newTitle = $state('');
  let createError = $state<{ message: string; requestId?: string } | null>(
    null,
  );
  let query = $derived(page.url.searchParams.get('q') ?? '');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pagination = $derived(normalizePagination(page.url.searchParams));
  let pages = $derived(Math.max(1, Math.ceil(total / pagination.pageSize)));
  let status = $derived(page.url.searchParams.get('status') ?? '');
  let filtered = $derived(Boolean(page.url.searchParams.get('q') || status));
  $effect(() => {
    const params = page.url.searchParams;
    const corrections: Record<string, string | null> = {};
    if (params.has('page') && params.get('page') !== String(pagination.page))
      corrections.page = String(pagination.page);
    if (
      params.has('pageSize') &&
      params.get('pageSize') !== String(pagination.pageSize)
    )
      corrections.pageSize = String(pagination.pageSize);
    if (!loading && !error && total > 0 && pagination.page > pages)
      corrections.page = String(pages);
    if (Object.keys(corrections).length) navigate(corrections, true);
  });
  onDestroy(() => clearTimeout(timer));
  function navigate(values: Record<string, string | null>, replace = false) {
    clearTimeout(timer);
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    void goto(url, { replace, reset: false });
  }
  function searchInput(value: string) {
    query = value;
    clearTimeout(timer);
    timer = setTimeout(
      () => navigate({ q: value.trim() || null, page: null }, true),
      350,
    );
  }
  async function create() {
    if (creating) return;
    const parsed = createAlbumSchema.shape.title.unwrap().safeParse(newTitle);
    if (!parsed.success) {
      createError = { message: t.titleTooLong };
      return;
    }
    creating = true;
    createError = null;
    const { api, id } = requestApi();
    const result = await call(
      api.api.admin.albums.$post({ query: {}, json: { title: parsed.data } }),
    );
    if (result.ok)
      await goto(
        resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
          id: result.data.id,
        }),
      );
    else if (!handleSession(result.error))
      createError = {
        message:
          result.error.kind === 'api' || result.error.kind === 'auth'
            ? result.error.message
            : t.createError,
        ...(id() ? { requestId: id()! } : {}),
      };
    creating = false;
  }
</script>

{#snippet statusFilter()}
  <div class="grid gap-xs text-label-sm">
    <span>{t.status}</span>
    <Select.Root
      type="single"
      value={status || '__all'}
      onValueChange={(value) =>
        navigate({ status: value === '__all' ? null : value, page: null })}
    >
      <Select.Trigger aria-label={t.status}>
        {status === 'draft'
          ? t.draft
          : status === 'published'
            ? t.publishedStatus
            : status === 'archived'
              ? t.archivedStatus
              : t.allStatuses}
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="__all" label={t.allStatuses} />
        <Select.Item value="draft" label={t.draft} />
        <Select.Item value="published" label={t.publishedStatus} />
        <Select.Item value="archived" label={t.archivedStatus} />
      </Select.Content>
    </Select.Root>
  </div>
{/snippet}
<div class="grid min-w-0 gap-lg">
  <div class="flex flex-wrap items-center justify-between gap-md">
    <h1 class="text-ui-title">{t.title}</h1>
    <Button
      onclick={() => {
        newTitle = '';
        createError = null;
        createOpen = true;
      }}
    >
      {t.newAlbum}
    </Button>
  </div>
  <div class="flex flex-wrap items-end gap-sm">
    <label class="grid min-w-0 flex-1 gap-xs text-label-sm">
      {t.search}<Input
        type="search"
        value={query}
        oninput={(event) => searchInput(event.currentTarget.value)}
      />
    </label>
    <div class="hidden md:block">{@render statusFilter()}</div>
    <div class="md:hidden">
      <Sheet.Root>
        <Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>
          {dt.filters} ({status ? 1 : 0})
        </Sheet.Trigger><Sheet.Content side="bottom">
          <Sheet.Header>
            <Sheet.Title>{dt.filters}</Sheet.Title><Sheet.Description>
              {dt.filtersDescription}
            </Sheet.Description>
          </Sheet.Header><Sheet.Body>
            {@render statusFilter()}
          </Sheet.Body><Sheet.Footer>
            <Sheet.Close class={buttonVariants({ variant: 'outline' })}>
              {dt.close}
            </Sheet.Close>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Root>
    </div>
  </div>
  <section aria-label={t.grid} class="min-w-0">
    {#if loading}
      <div role="status" class="grid gap-md">
        <span class="sr-only">{dt.loading}</span>
        <div class="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {#each [1, 2, 3] as n (n)}<div
              class="overflow-hidden rounded-md border border-rule bg-surface"
              aria-hidden="true"
            >
              <div
                class="aspect-video border-b border-rule bg-surface-sunken"
              ></div>
              <div class="grid gap-sm p-md">
                <div class="h-lg w-2/3 rounded-md bg-surface-sunken"></div>
                <div class="h-md w-1/3 rounded-md bg-surface-sunken"></div>
                <div class="h-md w-1/2 rounded-md bg-surface-sunken"></div>
                <div class="h-md w-1/2 rounded-md bg-surface-sunken"></div>
              </div>
            </div>{/each}
        </div>
      </div>
    {:else if error}
      <ErrorNotice
        message={`${error.message}${error.requestId ? ` (${t.requestId}: ${error.requestId})` : ''}`}
        onRetry={reload}
      />
    {:else if rows.length === 0}
      <EmptyState title={filtered ? t.filteredEmpty : t.empty} description="">
        {#snippet actions()}{#if filtered}<Button
              variant="outline"
              onclick={() => navigate({ q: null, status: null, page: null })}
            >
              {dt.clear}
            </Button>{/if}{/snippet}
      </EmptyState>
    {:else}
      <ul class="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
        {#each rows as row (row.id)}
          <li
            class="min-w-0 overflow-hidden rounded-md border border-rule bg-surface"
          >
            <a
              href={resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
                id: row.id,
              })}
              aria-label={title(row)}
              class="block focus-visible:outline-focus"
            >
              <div
                class="flex aspect-video items-center justify-center overflow-hidden border-b border-rule bg-surface-sunken"
              >
                {#if row.cover?.thumbUrl}<img
                    src={row.cover.thumbUrl}
                    alt=""
                    class="h-full w-full object-cover"
                  />{:else}<ImageIcon
                    aria-hidden="true"
                    class="text-muted"
                  />{/if}
              </div>
            </a>
            <div class="grid gap-sm p-md">
              <div class="flex min-w-0 items-start justify-between gap-sm">
                <a
                  href={resolve(
                    '/admin/(session)/(panel)/(gated)/galeria/[id]',
                    { id: row.id },
                  )}
                  title={title(row)}
                  class="flex min-h-touch-target min-w-touch-target min-w-0 items-center text-label-md text-ink hover:underline focus-visible:underline"
                >
                  <span class="line-clamp-2 break-words">{title(row)}</span>
                </a>
                <Menu.Root>
                  <Menu.Trigger
                    class={buttonVariants({ variant: 'ghost', size: 'icon' })}
                    aria-label={dt.actions(title(row))}
                  >
                    ⋯
                  </Menu.Trigger><Menu.Content>
                    <Menu.Item
                      onSelect={() =>
                        goto(
                          resolve(
                            '/admin/(session)/(panel)/(gated)/galeria/[id]',
                            { id: row.id },
                          ),
                        )}
                    >
                      {t.edit}
                    </Menu.Item>
                    {#each row.status === 'draft' ? ['publish', 'archive'] : row.status === 'published' ? ['unpublish', 'archive'] : ['restore'] as action (action)}<Menu.Item
                        disabled={busy.includes(row.id)}
                        onSelect={() => choose(row, action as AlbumTransition)}
                      >
                        {editorial.actions[action as AlbumTransition]}
                      </Menu.Item>{/each}
                    {#if page.data.user.role === 'admin'}<Menu.Item
                        disabled={busy.includes(row.id)}
                        onSelect={() => choose(row, 'delete')}
                      >
                        {t.remove}
                      </Menu.Item>{/if}
                  </Menu.Content>
                </Menu.Root>
              </div>
              <div><StatusBadge status={row.status} gender="masculine" /></div>
              {#if row.eventDate || row.location}<p
                  class="break-words text-body-sm text-muted"
                >
                  {row.eventDate
                    ? formatEventDate(row.eventDate)
                    : ''}{row.eventDate && row.location
                    ? ' · '
                    : ''}{row.location ?? ''}
                </p>{/if}
              <p class="text-body-sm text-muted">
                {t.updated}: {formatRelativeDate(row.updatedAt)}
              </p>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
  <div class="flex flex-wrap items-end justify-between gap-md">
    <p aria-live="polite" class="text-body-sm">
      {#if !loading && !error}{dt.range(
          rows.length ? (pagination.page - 1) * pagination.pageSize + 1 : 0,
          rows.length
            ? (pagination.page - 1) * pagination.pageSize + rows.length
            : 0,
          total,
        )}{/if}
    </p>
    <div class="flex flex-wrap items-end gap-sm">
      <div class="grid gap-xs text-label-sm">
        <span>{dt.pageSize}</span><Select.Root
          type="single"
          value={String(pagination.pageSize)}
          onValueChange={(value) => navigate({ pageSize: value, page: null })}
        >
          <Select.Trigger aria-label={dt.pageSize}>
            {pagination.pageSize}
          </Select.Trigger><Select.Content>
            {#each [...new Set( [10, 20, 50, pagination.pageSize] )].sort((a, b) => a - b) as size (size)}<Select.Item
                value={String(size)}
                label={String(size)}
              />{/each}
          </Select.Content>
        </Select.Root>
      </div>
      <span class="self-center text-body-sm">
        {dt.page(pagination.page, pages)}
      </span><Button
        variant="outline"
        disabled={pagination.page <= 1 || loading}
        onclick={() => navigate({ page: String(pagination.page - 1) })}
      >
        {dt.previous}
      </Button><Button
        variant="outline"
        disabled={pagination.page * pagination.pageSize >= total || loading}
        onclick={() => navigate({ page: String(pagination.page + 1) })}
      >
        {dt.next}
      </Button>
    </div>
  </div>
</div>
<Dialog.Root bind:open={createOpen}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{t.newAlbum}</Dialog.Title><Dialog.Description>
        {t.create}
      </Dialog.Description>
    </Dialog.Header>
    <form
      class="grid gap-md"
      onsubmit={(event) => {
        event.preventDefault();
        void create();
      }}
    >
      <label class="grid gap-xs text-label-sm">
        {t.albumTitle}<Input bind:value={newTitle} maxlength={300} />
      </label>{#if createError}<p role="alert" class="text-error">
          {createError.message}{#if createError.requestId}
            ({t.requestId}: {createError.requestId}){/if}
        </p>{/if}<Dialog.Footer>
        <Button type="submit" disabled={creating}>
          {creating ? t.creating : t.create}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
{#if selected}
  <ConfirmDialog
    bind:open={confirm}
    title={editorial.actions.unpublish}
    description={editorial.confirm.unpublish}
    confirmLabel={editorial.actions.unpublish}
    onconfirm={() => {
      confirm = false;
      if (selected) void run(selected, 'unpublish');
    }}
  />
  <DestructiveDialog
    bind:open={destructive}
    title={pending === 'delete' ? t.remove : editorial.actions.archive}
    description={pending === 'delete'
      ? t.removeDescription
      : editorial.confirm.archive}
    name={title(selected)}
    confirmLabel={pending === 'delete' ? t.remove : editorial.actions.archive}
    onconfirm={() => {
      destructive = false;
      if (selected) void run(selected, pending);
    }}
  />
{/if}
