<script lang="ts">
  /** T12/T20/T23/T24/T26: bind open, provide userId/isAdmin and onselect.
   * multiple selects an array; exclude marks already-used IDs; requireAlt prevents
   * confirming a cover without alt. onselect receives full MediaItem records. */
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { mediaText as t } from '@fo/shared/ui-text/media';
  import { createApi, call } from '$lib/api-client';
  import * as Dialog from '$lib/components/ui/dialog';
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
  }: {
    open?: boolean;
    multiple?: boolean;
    exclude?: string[];
    requireAlt?: boolean;
    userId: string;
    isAdmin?: boolean;
    onselect: (items: MediaItem[]) => void;
  } = $props();
  let tab = $state<'library' | 'upload'>('library');
  let search = $state('');
  let query = $state('');
  let page = $state(1);
  let total = $state(0);
  let items = $state<MediaItem[]>([]);
  let selected = $state<MediaItem[]>([]);
  let loading = $state(false);
  let error = $state('');
  let selectionError = $state('');
  let unconfirmed = $state(false);
  let editing = $state<MediaItem | null>(null);
  let editOpen = $state(false);
  let stale = $state<StaleContent[]>([]);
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
      stale = [];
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
    if (response.ok) updated(response.data, stale);
    else if (response.error.kind === 'session-expired') session = true;
    else
      error = response.error.kind === 'api' ? response.error.message : t.failed;
  }
  function updated(item: MediaItem, content: StaleContent[]) {
    items = items.map((entry) => (entry.id === item.id ? item : entry));
    selected = selected.map((entry) => (entry.id === item.id ? item : entry));
    editing = item;
    stale = content;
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
    <div class="flex flex-wrap gap-sm" aria-label={t.title}>
      <Button
        variant={tab === 'library' ? 'default' : 'outline'}
        aria-pressed={tab === 'library'}
        onclick={() => (tab = 'library')}
      >
        {t.library}
      </Button><Button
        variant={tab === 'upload' ? 'default' : 'outline'}
        aria-pressed={tab === 'upload'}
        onclick={() => (tab = 'upload')}
      >
        {t.upload}
      </Button>
    </div>
    {#if tab === 'library'}
      <label class="grid gap-sm">
        <span>{t.search}</span><input
          type="search"
          maxlength="200"
          class="min-h-touch-target w-full rounded-md border border-rule p-sm"
          bind:value={search}
        />
      </label>
      <div aria-live="polite" class="min-h-touch-target">
        {#if loading}{t.loading}{:else if error}<ErrorNotice
            message={error}
            onRetry={() => load(query, page)}
          />{:else if !items.length}{query ? t.noResults : t.empty}{/if}
      </div>
      <ul class="grid grid-cols-2 gap-md sm:grid-cols-3" aria-label={t.library}>
        {#each items as item (item.id)}
          {@const isSelected = selected.some(
            (entry) => entry.id === item.id,
          )}{@const excluded = exclude.includes(item.id)}
          <li class="flex min-w-0 flex-col gap-sm">
            <button
              type="button"
              class="min-h-touch-target min-w-0 rounded-md border border-rule p-sm text-left focus-visible:outline-focus"
              aria-pressed={isSelected}
              disabled={excluded}
              onclick={() => toggle(item)}
            >
              <img
                class="aspect-square w-full object-cover"
                src={item.thumbUrl}
                alt=""
              /><span class="block break-all">
                {item.originalName ?? item.altText}
              </span>{#if excluded}<span>
                  {t.excluded}
                </span>{:else if isSelected}<span>{t.selected}</span>{/if}
            </button><Button
              variant="outline"
              onclick={() => {
                editing = item;
                editOpen = true;
              }}
            >
              {t.edit}
            </Button>
          </li>
        {/each}
      </ul>
      <div class="flex flex-wrap items-center gap-sm">
        <Button
          variant="outline"
          disabled={page <= 1 || loading}
          onclick={() => page--}
        >
          {t.previous}
        </Button><span>{t.page} {page}</span><Button
          variant="outline"
          disabled={page * pageSize >= total || loading}
          onclick={() => page++}
        >
          {t.next}
        </Button>
      </div>
    {:else}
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
    {/if}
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
            {t.edit}: {item.originalName ?? item.altText}
          </Button>{/each}
      </div>{/if}
    <StaleNotice
      items={stale}
      {isAdmin}
      onclose={() => (stale = [])}
      onsessionexpired={() => (session = true)}
    />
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
