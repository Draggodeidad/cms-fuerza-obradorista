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
  import DataTable from '$lib/components/admin/data-table/data-table.svelte';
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
  import { formatRelativeDate } from '$lib/format';
  import { postsListText as t } from '@fo/shared/ui-text/posts-list';
  import { editorialText as editorial } from '@fo/shared/ui-text/editorial';
  import type {
    CategoryItem,
    PostSummary,
    PostTransition,
  } from '@fo/shared/schemas/posts';
  import Star from '@lucide/svelte/icons/star';

  let rows = $state<PostSummary[]>([]),
    categories = $state<CategoryItem[]>([]),
    total = $state(0);
  let loading = $state(true),
    error = $state<{ message: string; requestId?: string } | null>(null);
  let busy = $state<string[]>([]),
    selected = $state<PostSummary | null>(null);
  let confirm = $state(false),
    destructive = $state(false),
    pending = $state<PostTransition | 'delete'>('archive');
  let revision = $state(0);
  const params = $derived(page.url.searchParams.toString());
  const filters = $derived([
    {
      key: 'status',
      label: t.status,
      options: [
        { value: '', label: t.allStatuses },
        { value: 'draft', label: 'Borrador' },
        { value: 'published', label: 'Publicada' },
        { value: 'archived', label: 'Archivada' },
      ],
    },
    {
      key: 'category',
      label: t.category,
      options: [
        { value: '', label: t.allCategories },
        ...categories.map((c) => ({ value: c.id, label: c.name })),
      ],
    },
  ]);
  $effect(() => {
    void load(params, revision);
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
        `${resolve('/admin/login')}?redirectTo=${encodeURIComponent(target)}`,
      );
      return true;
    }
    return failure.kind === 'gate';
  }
  async function load(query: string, _revision: number) {
    loading = true;
    error = null;
    const search = new URLSearchParams(query),
      pagination = normalizePagination(search);
    const { api, id } = requestApi();
    const result = await call(
      api.api.admin.posts.$get({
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
          ...(search.get('category')
            ? { category: search.get('category')! }
            : {}),
        },
      }),
    );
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
        for (const field of ['q', 'status', 'category'])
          if (fields[field]) url.searchParams.delete(field);
        if (url.href !== page.url.href) {
          toast.error(t.invalidFilter);
          await goto(url, { replaceState: true });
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
    const categoryRequest = requestApi();
    const cats = await call(
      categoryRequest.api.api.admin.categories.$get({ query: {} }),
    );
    if (cats.ok) categories = cats.data;
    else if (!handleSession(cats.error))
      error = {
        message: failureMessage(cats.error),
        ...(categoryRequest.id() ? { requestId: categoryRequest.id()! } : {}),
      };
    loading = false;
  }
  function reload() {
    revision++;
  }
  function title(row: PostSummary) {
    return row.title || t.untitled;
  }
  function choose(row: PostSummary, action: PostTransition | 'delete') {
    selected = row;
    pending = action;
    if (action === 'unpublish') confirm = true;
    else if (action === 'archive' || action === 'delete') destructive = true;
    else void run(row, action);
  }
  async function run(row: PostSummary, action: PostTransition | 'delete') {
    if (busy.includes(row.id)) return;
    busy = [...busy, row.id];
    const { api, id } = requestApi();
    const endpoint = api.api.admin.posts[':id'];
    const arg = { param: { id: row.id }, query: {}, json: {} };
    const result =
      action === 'delete'
        ? await call(endpoint.$delete({ param: { id: row.id }, query: {} }))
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
          resolve('/admin/(session)/(panel)/(gated)/notas/[id]', {
            id: row.id,
          }),
        );
      } else {
        toast.error(
          `${failureMessage(result.error)}${id() ? ` (${t.requestId}: ${id()})` : ''}`,
        );
        if (
          result.error.kind === 'api' &&
          ['NOT_FOUND', 'INVALID_TRANSITION'].includes(result.error.code)
        )
          reload();
      }
    }
    busy = busy.filter((id) => id !== row.id);
  }
</script>

<div class="grid gap-lg">
  <div class="flex flex-wrap items-center justify-between gap-md">
    <h1 class="text-ui-title">{t.title}</h1>
    <a
      class={buttonVariants()}
      href={resolve('/admin/(session)/(panel)/(gated)/notas/nueva')}
    >
      {t.newPost}
    </a>
  </div>
  {#snippet note(row: PostSummary)}<div
      class="flex min-w-0 items-center gap-sm"
    >
      <div
        class="h-3xl w-3xl shrink-0 overflow-hidden rounded-md bg-surface-sunken"
      >
        {#if row.cover?.thumbUrl}<img
            class="h-full w-full object-cover"
            src={row.cover.thumbUrl}
            alt=""
          />{/if}
      </div>
      <a
        class="break-words text-primary underline"
        href={resolve('/admin/(session)/(panel)/(gated)/notas/[id]', {
          id: row.id,
        })}
      >
        {title(row)}
      </a>{#if row.isFeatured}<Star
          aria-label={t.featured}
          class="shrink-0"
        />{/if}
    </div>{/snippet}
  {#snippet state(row: PostSummary)}<div
      class="flex flex-wrap items-center gap-xs"
    >
      <StatusBadge status={row.status} /><span>{row.category.name}</span>
    </div>{/snippet}
  {#snippet author(row: PostSummary)}{row.author?.name ||
      t.unknownAuthor}{/snippet}
  {#snippet updated(row: PostSummary)}{formatRelativeDate(
      row.updatedAt,
    )}{/snippet}
  {#snippet actions(row: PostSummary)}
    <Menu.Item
      onSelect={() =>
        goto(
          resolve('/admin/(session)/(panel)/(gated)/notas/[id]', {
            id: row.id,
          }),
        )}
    >
      {t.edit}
    </Menu.Item>
    {#each row.status === 'draft' ? ['publish', 'archive'] : row.status === 'published' ? ['unpublish', 'archive'] : ['restore'] as action}
      <Menu.Item
        disabled={busy.includes(row.id)}
        onSelect={() => choose(row, action as PostTransition)}
      >
        {editorial.actions[action as PostTransition]}
      </Menu.Item>
    {/each}
    {#if page.data.user.role === 'admin'}<Menu.Item
        disabled={busy.includes(row.id)}
        onSelect={() => choose(row, 'delete')}
      >
        {t.remove}
      </Menu.Item>{/if}
  {/snippet}
  <DataTable
    {rows}
    {total}
    columns={[
      { label: t.note, cell: note },
      { label: t.status, cell: state },
      { label: t.author, cell: author },
      { label: t.updated, cell: updated },
    ]}
    rowTitle={title}
    rowKey={(row) => row.id}
    {actions}
    {filters}
    {loading}
    {error}
    retry={reload}
    search={{ param: 'q', label: t.search }}
    emptyText={t.empty}
    filteredEmptyText={t.filteredEmpty}
  />
</div>
{#if selected}
  <ConfirmDialog
    bind:open={confirm}
    title={editorial.actions.unpublish}
    description={editorial.confirm.unpublish}
    confirmLabel={editorial.actions.unpublish}
    onconfirm={() => selected && void run(selected, 'unpublish')}
  />
  <DestructiveDialog
    bind:open={destructive}
    title={pending === 'delete' ? t.remove : editorial.actions.archive}
    description={pending === 'delete'
      ? t.removeDescription
      : editorial.confirm.archive}
    name={title(selected)}
    confirmLabel={pending === 'delete' ? t.remove : editorial.actions.archive}
    onconfirm={() => selected && void run(selected, pending)}
  />
{/if}
