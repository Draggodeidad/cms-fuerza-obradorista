<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import {
    call,
    createApi,
    errorsText,
    type ApiFailure,
  } from '$lib/api-client';
  import { formatRelativeDate } from '$lib/format';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  import EmptyState from '$lib/components/admin/base/empty-state.svelte';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import LoadingSkeleton from '$lib/components/admin/base/loading-skeleton.svelte';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import { Button } from '$lib/components/ui/button';
  import { dashboardText as t } from '@fo/shared/ui-text/dashboard';
  import type { PostSummary } from '@fo/shared/schemas/posts';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';

  type ListState = { loading: boolean; items: PostSummary[]; error: string };
  let recent = $state<ListState>({ loading: true, items: [], error: '' });
  let drafts = $state<ListState>({ loading: true, items: [], error: '' });
  let albumBusy = $state(false);
  let albumError = $state('');

  function message(error: ApiFailure): string {
    if (error.kind === 'session-expired') {
      window.location.assign(
        '/admin/login?redirectTo=' + encodeURIComponent('/admin'),
      );
      return errorsText.sessionExpired;
    }
    if (error.kind === 'api' || error.kind === 'auth') return error.message;
    if (error.kind === 'network') return errorsText.network;
    if (error.kind === 'rate-limited') return errorsText.rateLimited;
    if (error.kind === 'unexpected' && error.requestId)
      return `${errorsText.unexpected} ${t.requestId} ${error.requestId}`;
    return errorsText.unexpected;
  }

  async function loadList(draft: boolean) {
    const state = draft ? drafts : recent;
    state.loading = true;
    state.error = '';
    let requestId: string | null = null;
    const fetchWithRequestId: typeof fetch = async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id');
      return response;
    };
    const result = await call(
      createApi(fetchWithRequestId).api.admin.posts.$get({
        query: draft ? { pageSize: '5', status: 'draft' } : { pageSize: '5' },
      }),
    );
    if (result.ok) state.items = result.data.items;
    else {
      state.error = message(result.error);
      if (requestId && result.error.kind !== 'unexpected')
        state.error += ` ${t.requestId} ${requestId}`;
    }
    state.loading = false;
  }

  async function createAlbum() {
    if (albumBusy) return;
    albumBusy = true;
    albumError = '';
    const result = await call(
      createApi(fetch).api.admin.albums.$post({ query: {}, json: {} }),
    );
    if (result.ok)
      await goto(
        resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
          id: result.data.id,
        }),
      );
    else
      albumError =
        result.error.kind === 'session-expired'
          ? message(result.error)
          : result.error.kind === 'api'
            ? result.error.message
            : t.albumError;
    albumBusy = false;
  }
  onMount(() => {
    void Promise.allSettled([loadList(false), loadList(true)]);
  });
</script>

<div class="grid gap-lg">
  <PageHeader title={t.title} />
  <div class="flex flex-col gap-sm sm:flex-row">
    <Button href={resolve('/admin/(session)/(panel)/(gated)/notas/nueva')}>
      {t.newPost}
    </Button>
    <Button
      variant="outline"
      disabled={albumBusy}
      aria-busy={albumBusy}
      onclick={createAlbum}
    >
      {albumBusy ? t.creatingAlbum : t.newAlbum}
    </Button>
  </div>
  {#if albumError}<p role="alert" class="flex items-center gap-sm text-error">
      <CircleAlert aria-hidden="true" />{albumError}
    </p>{/if}
  <div class="grid gap-lg lg:grid-cols-2">
    {#each [{ title: t.recent, state: recent, draft: false }, { title: t.drafts, state: drafts, draft: true }] as card (card.title)}
      <section class="min-w-0 rounded-md border border-rule bg-surface p-md">
        <div class="flex flex-wrap items-center justify-between gap-sm">
          <h2 class="text-ui-section">{card.title}</h2>
          <!-- eslint-disable svelte/no-navigation-without-resolve -- La ruta se resuelve antes de añadir el filtro. -->
          <a
            class="inline-flex min-h-touch-target items-center underline"
            href={card.draft
              ? `${resolve('/admin/(session)/(panel)/(gated)/notas')}?status=draft`
              : resolve('/admin/(session)/(panel)/(gated)/notas')}
          >
            {t.viewAll}
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>
        <div class="mt-md min-h-sidebar">
          {#if card.state.loading}
            <LoadingSkeleton label={t.loading} />
          {:else if card.state.error}
            <ErrorNotice
              message={card.state.error}
              onRetry={() => void loadList(card.draft)}
            />
          {:else if card.state.items.length === 0}
            <EmptyState
              title={card.draft ? t.draftEmptyTitle : t.emptyTitle}
              description={card.draft ? t.draftEmpty : t.recentEmpty}
              level={3}
            />
          {:else}
            <ul class="divide-y divide-rule">
              {#each card.state.items as post (post.id)}
                <li>
                  <a
                    class="grid min-h-touch-target gap-xs py-md hover:bg-surface-sunken"
                    href={resolve(
                      '/admin/(session)/(panel)/(gated)/notas/[id]',
                      { id: post.id },
                    )}
                  >
                    <span class="text-label-md break-words">
                      {post.title.trim() || t.untitled}
                    </span>
                    <span
                      class="flex flex-wrap items-center gap-sm text-body-sm text-muted"
                    >
                      <StatusBadge status={post.status} />
                      <span>{post.category.name}</span>
                      <span>{formatRelativeDate(post.updatedAt)}</span>
                    </span>
                  </a>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      </section>
    {/each}
  </div>
</div>
