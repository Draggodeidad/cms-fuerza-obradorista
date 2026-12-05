<script lang="ts">
  /** T12/T20/T23/T24/T26: bind open, provide userId/isAdmin and onselect.
   * multiple selects an array; exclude marks already-used IDs; requireAlt prevents
   * confirming a cover without alt. onselect receives full MediaItem records.
   * bind:stale exposes pending uses to retain and show after closing. */
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { mediaText as t } from '@fo/shared/ui-text/media';
  import { createApi, call } from '$lib/api-client';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Tabs from '$lib/components/ui/tabs';
  import Check from '@lucide/svelte/icons/check';
  import Pencil from '@lucide/svelte/icons/pencil';
  import { formatDate } from '$lib/format';
  import { SvelteMap } from 'svelte/reactivity';
  import { Button } from '$lib/components/ui/button';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import Uploader from '$lib/components/admin/media/uploader.svelte';
  import MediaEdit from './media-edit.svelte';
  import StaleNotice from './stale-notice.svelte';
  import SessionExpiredDialog from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  let {
    open = $bindable(false),
    multiple = false,
    exclude = [],
    requireAlt = false,
    userId,
    isAdmin = false,
    onselect,
    stale = $bindable([]),
  }: {
    open?: boolean;
    multiple?: boolean;
    exclude?: string[];
    requireAlt?: boolean;
    userId: string;
    isAdmin?: boolean;
    onselect: (items: MediaItem[]) => void;
    stale?: StaleContent[];
  } = $props();
  let tab = $state('library');
  let search = $state('');
  let query = $state('');
  let page = $state(1);
  let total = $state(0);
  let items = $state<MediaItem[]>([]);
  const positions = new SvelteMap<
    string,
    { position: number; total: number }
  >();
  let selected = $state<MediaItem[]>([]);
  let loading = $state(false);
  let error = $state('');
  let selectionError = $state('');
  let unconfirmed = $state(false);
  let editing = $state<MediaItem | null>(null);
  let editOpen = $state(false);
  let noticeVisible = $state(false);
  let session = $state(false);
  let request = 0;
  const pageSize = 20;
  $effect(() => {
    if (!open) {
      selected = [];
      search = '';
      query = '';
      page = 1;
      tab = 'library';
      noticeVisible = false;
      selectionError = '';
      unconfirmed = false;
      request++;
    }
  });
  $effect(() => {
    const value = search;
    const timer = setTimeout(() => {
      query = value.trim();
      page = 1;
    }, 300);
    return () => clearTimeout(timer);
  });
  $effect(() => {
    if (open && tab === 'library') {
      void load(query, page);
    }
  });
  async function load(q: string, currentPage: number) {
    const serial = ++request;
    loading = true;
    error = '';
    const response = await call(
      createApi(fetch).api.admin.media.$get({
        query: { q, page: String(currentPage), pageSize: String(pageSize) },
      }),
    );
    if (serial !== request) return;
    loading = false;
    if (!response.ok) {
      if (response.error.kind === 'session-expired') session = true;
      error = response.error.kind === 'api' ? response.error.message : t.failed;
      return;
    }
    items = response.data.items;
    total = response.data.total;
    items.forEach((item, index) =>
      positions.set(item.id, {
        position: (currentPage - 1) * pageSize + index + 1,
        total,
      }),
    );
  }
  function itemName(item: MediaItem) {
    return (
      item.originalName?.trim() ||
      item.altText.trim() ||
      t.unnamed(
        positions.get(item.id)?.position ??
          selected.findIndex((entry) => entry.id === item.id) + 1,
        positions.get(item.id)?.total ?? selected.length,
        formatDate(item.createdAt),
      )
    );
  }
  function toggle(item: MediaItem) {
    if (exclude.includes(item.id)) return;
    selectionError = '';
    if (selected.some((entry) => entry.id === item.id))
      selected = selected.filter((entry) => entry.id !== item.id);
    else selected = multiple ? [...selected, item] : [item];
  }
  function confirm() {
    if (!selected.length) {
      selectionError = t.noSelection;
      return;
    }
    if (requireAlt && selected.some((item) => !item.altText.trim())) {
      selectionError = t.requiredAlt;
      return;
    }
    onselect(selected);
    open = false;
  }
  async function reloadItem(id: string) {
    const response = await call(
      createApi(fetch).api.admin.media[':id'].$get({
        param: { id },
        query: {},
      }),
    );
    if (response.ok) updated(response.data, []);
    else if (response.error.kind === 'session-expired') session = true;
    else
      error = response.error.kind === 'api' ? response.error.message : t.failed;
  }
  function updated(item: MediaItem, content: StaleContent[]) {
    items = items.map((entry) => (entry.id === item.id ? item : entry));
    selected = selected.map((entry) => (entry.id === item.id ? item : entry));
    editing = item;
    if (content.length) {
      const merged = new SvelteMap(
        stale.map((entry) => [`${entry.type}:${entry.id}`, entry]),
      );
      for (const entry of content)
        merged.set(`${entry.type}:${entry.id}`, entry);
      stale = [...merged.values()];
      noticeVisible = true;
    }
    selectionError = '';
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content class="picker-dialog">
    <Dialog.Header>
      <Dialog.Title>{t.title}</Dialog.Title><Dialog.Description>
        {t.description}
      </Dialog.Description>
    </Dialog.Header>
    <Tabs.Root bind:value={tab}>
      <Tabs.List aria-label={t.title}>
        <Tabs.Trigger value="library">{t.library}</Tabs.Trigger>
        <Tabs.Trigger value="upload">{t.upload}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="library" class="flex min-w-0 flex-col gap-md">
        <label class="grid gap-sm">
          <span>{t.search}</span><input
            type="search"
            maxlength="200"
            class="min-h-touch-target w-full rounded-md border border-rule p-sm"
            bind:value={search}
          />
        </label>
        {#if loading || search.trim() !== query}
          <p role="status">{t.loading}</p>
          <div
            aria-hidden="true"
            class="grid grid-cols-2 gap-md sm:grid-cols-4"
          >
            {#each [1, 2, 3, 4] as skeleton (skeleton)}<div
                class="aspect-square rounded-md bg-surface-sunken"
              ></div>{/each}
          </div>
        {:else if error}
          <ErrorNotice message={error} onRetry={() => load(query, page)} />
        {:else if !items.length}
          <p role="status">{query ? t.noResults : t.empty}</p>
        {:else}
          <ul
            class="grid grid-cols-2 gap-md sm:grid-cols-4"
            aria-label={t.library}
          >
            {#each items as item (item.id)}
              {@const isSelected = selected.some(
                (entry) => entry.id === item.id,
              )}
              {@const excluded = exclude.includes(item.id)}
              {@const name = itemName(item)}
              <li class="relative min-w-0">
                <button
                  type="button"
                  class:chosen={isSelected}
                  class="min-h-touch-target w-full min-w-0 rounded-md border border-rule p-sm text-left focus-visible:outline-focus"
                  aria-label={`${name}${excluded ? ` ${t.excluded}` : isSelected ? ` ${t.selected}` : ''}`}
                  aria-pressed={isSelected}
                  disabled={excluded}
                  onclick={() => toggle(item)}
                >
                  <img
                    class="aspect-square w-full object-cover"
                    src={item.thumbUrl}
                    alt=""
                  />
                  {#if isSelected}<span
                      class="absolute top-sm left-sm rounded-md bg-primary p-xs text-on-primary"
                    >
                      <Check aria-hidden="true" />
                    </span>{/if}
                  <span class="block break-all">{name}</span>
                  {#if excluded}<span>
                      {t.excluded}
                    </span>{:else if isSelected}<span>{t.selected}</span>{/if}
                </button>
                <Button
                  variant="outline"
                  size="icon"
                  class="absolute top-sm right-sm"
                  aria-label={t.editNamed(name)}
                  onclick={() => {
                    editing = item;
                    editOpen = true;
                  }}
                >
                  <Pencil aria-hidden="true" />
                </Button>
              </li>
            {/each}
          </ul>
        {/if}
        {#if !loading && search.trim() === query && !error}
          <div class="flex flex-wrap items-center gap-sm">
            <Button
              variant="outline"
              disabled={page <= 1 || loading || search.trim() !== query}
              onclick={() => page--}
            >
              {t.previous}
            </Button>
            <span aria-live="polite">
              {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(
                page * pageSize,
                total,
              )}
              {t.rangeOf}
              {total}
            </span>
            <Button
              variant="outline"
              disabled={page * pageSize >= total ||
                loading ||
                search.trim() !== query}
              onclick={() => page++}
            >
              {t.next}
            </Button>
          </div>
        {/if}
      </Tabs.Content>
      <Tabs.Content value="upload" class="flex min-w-0 flex-col gap-md">
        <Uploader
          {multiple}
          onuploaded={(item) => {
            selected = multiple
              ? [...selected.filter((entry) => entry.id !== item.id), item]
              : [item];
          }}
          onbatchend={(batch) => {
            unconfirmed = batch.unconfirmed.length > 0;
          }}
          onsessionexpired={() => (session = true)}
        />
        {#if unconfirmed}<p role="alert">{t.unconfirmed}</p>{/if}
      </Tabs.Content>
    </Tabs.Root>
    <div aria-live="polite" class="min-h-touch-target">
      <p>{t.selection}: {selected.length}</p>
      {#if selectionError}<p role="alert" class="text-error">
          {selectionError}
        </p>{/if}
    </div>
    {#if requireAlt && selected.length}<div class="flex flex-wrap gap-sm">
        {#each selected as item (item.id)}<Button
            variant="outline"
            onclick={() => {
              editing = item;
              editOpen = true;
            }}
          >
            {t.edit}: {itemName(item)}
          </Button>{/each}
      </div>{/if}
    {#if noticeVisible}<StaleNotice
        items={stale}
        {isAdmin}
        onclose={() => (noticeVisible = false)}
        onupdated={(done) => {
          const keys = new Set(done.map((item) => `${item.type}:${item.id}`));
          stale = stale.filter((item) => !keys.has(`${item.type}:${item.id}`));
        }}
        onsessionexpired={() => (session = true)}
      />{/if}
    <Dialog.Footer>
      <Button variant="outline" onclick={() => (open = false)}>
        {t.cancel}
      </Button><Button onclick={confirm}>{t.choose}</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
{#if editing}<MediaEdit
    bind:open={editOpen}
    item={editing}
    {userId}
    onupdated={updated}
    onreload={reloadItem}
  />{/if}
<SessionExpiredDialog
  bind:open={session}
  {userId}
  resourceKey="media-picker"
  value={{}}
/>

<style>
  :global(.picker-dialog) {
    max-width: var(--spacing-form-max);
  }
  :global(.picker-dialog > div) {
    align-content: start;
  }
  .chosen {
    border-color: var(--color-primary);
  }
  @media (max-width: 40rem) {
    :global(.picker-dialog) {
      inset: 0;
      width: 100%;
      max-width: none;
      height: 100dvh;
      max-height: none;
      transform: none;
      translate: none;
      border-radius: 0;
    }
  }
</style>
