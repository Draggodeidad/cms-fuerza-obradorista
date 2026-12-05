<script lang="ts">
  import { onMount, tick } from 'svelte';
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
  import ListSkeleton from '$lib/components/admin/dashboard/list-skeleton.svelte';
  import { toast } from '$lib/components/admin/toaster';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import { Button } from '$lib/components/ui/button';
  import { dashboardText as t } from '@fo/shared/ui-text/dashboard';
  import type { PostSummary } from '@fo/shared/schemas/posts';

  type ListState = { loading: boolean; items: PostSummary[]; error: string };
  let recent = $state<ListState>({ loading: true, items: [], error: '' });
  let drafts = $state<ListState>({ loading: true, items: [], error: '' });
  let albumBusy = $state(false);
  let albumButton = $state<HTMLButtonElement | null>(null);

  function requestWithId() {
    let requestId: string | null = null;
    const fetcher: typeof fetch = async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id');
      return response;
    };
    return { fetcher, getRequestId: () => requestId };
  }

  function failureMessage(error: ApiFailure, requestId: string | null): string {
    const result = message(error);
    return requestId && error.kind !== 'unexpected'
      ? `${result} ${t.requestId} ${requestId}`
      : result;
  }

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
    const request = requestWithId();
    const result = await call(
      createApi(request.fetcher).api.admin.posts.$get({
        query: draft ? { pageSize: '5', status: 'draft' } : { pageSize: '5' },
      }),
    );
    if (result.ok) state.items = result.data.items;
    else state.error = failureMessage(result.error, request.getRequestId());
    state.loading = false;
  }

  async function createAlbum() {
    if (albumBusy) return;
    albumBusy = true;
    const request = requestWithId();
    const result = await call(
      createApi(request.fetcher).api.admin.albums.$post({
        query: {},
        json: {},
      }),
    );
    if (result.ok)
      await goto(
        resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
          id: result.data.id,
        }),
      );
    else {
      const error = result.error;
      const text =
        error.kind === 'unexpected' && !error.requestId
          ? t.albumError
          : failureMessage(error, request.getRequestId());
      if (error.kind !== 'gate' && error.kind !== 'session-expired')
        toast.error(text, {
          duration: Infinity,
          closeButton: true,
          onDismiss: () => albumButton?.focus(),
        });
    }
    albumBusy = false;
    if (!result.ok) {
      await tick();
      albumButton?.focus();
    }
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
      bind:ref={albumButton}
      disabled={albumBusy}
      aria-busy={albumBusy}
      onclick={createAlbum}
    >
      {albumBusy ? t.creatingAlbum : t.newAlbum}
    </Button>
  </div>
  <div class="grid grid-cols-1 items-start gap-lg lg:grid-cols-2">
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
        <div class="mt-md grid min-w-0 grid-cols-1">
          <div
            class={card.state.loading
              ? 'col-start-1 row-start-1'
              : 'invisible col-start-1 row-start-1 md:hidden'}
            aria-hidden={!card.state.loading}
          >
            <div
              role="status"
              aria-label={card.draft ? t.loadingDrafts : t.loadingRecent}
            >
              <ListSkeleton />
            </div>
          </div>
          <div
            class="col-start-1 row-start-1 flex min-w-0 flex-col"
            class:justify-center={!card.state.loading &&
              !card.state.error &&
              card.state.items.length === 0}
          >
            {#if !card.state.loading}
              {#if card.state.error}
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
                <ul>
                  {#each card.state.items as post (post.id)}
                    <li>
                      <a
                        class="flex min-h-4xl min-w-0 flex-col justify-center gap-xs border-b border-rule py-sm hover:bg-surface-sunken"
                        href={resolve(
                          '/admin/(session)/(panel)/(gated)/notas/[id]',
                          { id: post.id },
                        )}
                      >
                        <span class="line-clamp-2 text-label-md break-words">
                          {post.title.trim() || t.untitled}
                        </span>
                        <span
                          class="flex min-w-0 flex-wrap items-center gap-sm text-body-sm text-muted"
                        >
                          <StatusBadge status={post.status} />
                          <span class="min-w-0 break-words">
                            {post.category.name}
                          </span>
                          <span>{formatRelativeDate(post.updatedAt)}</span>
                        </span>
                      </a>
                    </li>
                  {/each}
                </ul>
              {/if}
            {/if}
          </div>
        </div>
      </section>
    {/each}
  </div>
</div>
