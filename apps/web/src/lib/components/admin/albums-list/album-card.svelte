<script lang="ts">
  /** Tarjeta de álbum: row contiene los datos; isAdmin, loading y busy controlan acciones; onchoose despacha la acción. */
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import { buttonVariants } from '$lib/components/ui/button';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import { formatRelativeDate, formatEventDate } from '$lib/format';
  import { dataTableText as dt } from '@fo/shared/ui-text/data-table';
  import { albumsListText as t } from '@fo/shared/ui-text/albums-list';
  import { editorialText as editorial } from '@fo/shared/ui-text/editorial';
  import type {
    AlbumSummary,
    AlbumTransition,
  } from '@fo/shared/schemas/albums';
  import ImageIcon from '@lucide/svelte/icons/image';
  let {
    row,
    isAdmin,
    loading,
    busy,
    onchoose,
  }: {
    row: AlbumSummary;
    isAdmin: boolean;
    loading: boolean;
    busy: boolean;
    onchoose: (row: AlbumSummary, action: AlbumTransition | 'delete') => void;
  } = $props();
  function title(item: AlbumSummary) {
    return item.title || t.untitled;
  }
</script>

<li class="min-w-0 overflow-hidden rounded-md border border-rule bg-surface">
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
        />{:else}<ImageIcon aria-hidden="true" class="text-muted" />{/if}
    </div>
  </a>
  <div class="grid gap-xs p-sm">
    <div class="flex min-w-0 items-start justify-between gap-sm">
      <a
        href={resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
          id: row.id,
        })}
        title={title(row)}
        class="flex min-h-touch-target min-w-touch-target min-w-0 items-center text-label-md text-ink hover:underline focus-visible:underline"
      >
        <span class="line-clamp-2 break-words">{title(row)}</span>
      </a>
      <Menu.Root>
        <Menu.Trigger
          class={buttonVariants({ variant: 'ghost', size: 'icon' })}
          disabled={loading}
          aria-label={dt.actions(title(row))}
        >
          ⋯
        </Menu.Trigger><Menu.Content>
          <Menu.Item
            onSelect={() =>
              goto(
                resolve('/admin/(session)/(panel)/(gated)/galeria/[id]', {
                  id: row.id,
                }),
              )}
          >
            {t.edit}
          </Menu.Item>
          {#each row.status === 'draft' ? ['publish', 'archive'] : row.status === 'published' ? ['unpublish', 'archive'] : ['restore'] as action (action)}<Menu.Item
              disabled={loading || busy}
              onSelect={() => onchoose(row, action as AlbumTransition)}
            >
              {editorial.actions[action as AlbumTransition]}
            </Menu.Item>{/each}
          {#if isAdmin}<Menu.Item
              disabled={loading || busy}
              onSelect={() => onchoose(row, 'delete')}
            >
              {t.remove}
            </Menu.Item>{/if}
        </Menu.Content>
      </Menu.Root>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-xs">
      <StatusBadge status={row.status} gender="masculine" /><span
        class="text-body-sm text-muted"
      >
        {t.updated}: {formatRelativeDate(row.updatedAt)}
      </span>
    </div>
    {#if row.eventDate || row.location}<p
        class="break-words text-body-sm text-muted"
      >
        {row.eventDate ? formatEventDate(row.eventDate) : ''}{row.eventDate &&
        row.location
          ? ' · '
          : ''}{row.location ?? ''}
      </p>{/if}
  </div>
</li>
