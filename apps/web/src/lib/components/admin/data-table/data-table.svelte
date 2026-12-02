<script lang="ts" generics="Row">
  /**
   * rows y total provienen de la API ya paginados y en su orden fijo; nunca se
   * ordenan en cliente. columns recibe fragmentos por fila; rowTitle identifica
   * cada menú, actions define sus opciones y filters describe la consulta.
   * loading, error y retry representan el estado de la petición del consumidor.
   * page, pageSize, q y filtros se conservan en la URL para navegación y enlaces.
   */
  import type { Snippet } from 'svelte';
  import { goto } from '$app/navigation';
  import { page as route } from '$app/state';
  import { onDestroy } from 'svelte';
  import { dataTableText as t } from '@fo/shared/ui-text/data-table';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import * as Sheet from '$lib/components/ui/sheet';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';

  type Filter = {
    key: string;
    label: string;
    options: { value: string; label: string }[];
  };
  let {
    rows,
    total,
    columns,
    rowTitle,
    rowKey,
    actions,
    filters = [],
    loading = false,
    error = null,
    retry = () => {},
    searchLabel = t.search,
  }: {
    rows: Row[];
    total: number;
    columns: { label: string; cell: Snippet<[Row]> }[];
    rowTitle: (row: Row) => string;
    rowKey: (row: Row) => string;
    actions: Snippet<[Row]>;
    filters?: Filter[];
    loading?: boolean;
    error?: { message: string; requestId?: string } | null;
    retry?: () => void;
    searchLabel?: string;
  } = $props();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let urlQuery = $derived(route.url.searchParams.get('q') ?? '');
  let query = $derived(urlQuery);
  let currentPage = $derived(
    Math.max(
      1,
      Number.parseInt(route.url.searchParams.get('page') ?? '1', 10) || 1,
    ),
  );
  let pageSize = $derived(
    Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(route.url.searchParams.get('pageSize') ?? '20', 10) ||
          20,
      ),
    ),
  );
  let filterCount = $derived(
    filters.filter((f) => route.url.searchParams.get(f.key)).length,
  );
  let filtered = $derived(Boolean(urlQuery || filterCount));
  let start = $derived(rows.length ? (currentPage - 1) * pageSize + 1 : 0);
  let end = $derived(rows.length ? start + rows.length - 1 : 0);
  onDestroy(() => clearTimeout(timer));
  function navigate(
    values: Record<string, string | null>,
    replaceState = false,
  ) {
    const url = new URL(route.url.href);
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // La URL actual ya incluye el base path resuelto por SvelteKit.
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    void goto(url, { replace: replaceState, reset: false });
  }
  function search(value: string) {
    query = value;
    clearTimeout(timer);
    timer = setTimeout(
      () => navigate({ q: value.trim() || null, page: null }, true),
      350,
    );
  }
  function clear() {
    clearTimeout(timer);
    query = '';
    navigate(
      Object.fromEntries(
        ['q', 'page', ...filters.map((f) => f.key)].map((key) => [key, null]),
      ),
    );
  }
</script>

{#snippet filterFields()}
  {#each filters as filter (filter.key)}
    <label class="grid gap-xs text-label-sm">
      {filter.label}
      <select
        class="min-h-touch-target min-w-touch-target rounded-md border border-subtle bg-surface px-sm"
        aria-label={filter.label}
        value={route.url.searchParams.get(filter.key) ?? ''}
        onchange={(event) =>
          navigate({
            [filter.key]: event.currentTarget.value || null,
            page: null,
          })}
      >
        {#each filter.options as option (option.value)}<option
            value={option.value}
          >
            {option.label}
          </option>{/each}
      </select>
    </label>
  {/each}
{/snippet}
<div class="grid min-w-0 gap-md">
  <div class="flex flex-wrap items-end gap-sm">
    <label class="grid min-w-0 flex-1 gap-xs text-label-sm">
      {searchLabel}
      <input
        class="min-h-touch-target min-w-0 rounded-md border border-subtle bg-surface px-sm"
        type="search"
        value={query}
        oninput={(event) => search(event.currentTarget.value)}
      />
    </label>
    <div class="hidden flex-wrap items-end gap-sm md:flex">
      {@render filterFields()}
    </div>
    {#if filters.length}
      <div class="md:hidden">
        <Sheet.Root>
          <Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>
            {t.filters} ({filterCount})
          </Sheet.Trigger>
          <Sheet.Content side="bottom">
            <Sheet.Header>
              <Sheet.Title>{t.filters}</Sheet.Title><Sheet.Description>
                {t.filtersDescription}
              </Sheet.Description>
            </Sheet.Header><Sheet.Body>
              <div class="grid gap-md">{@render filterFields()}</div>
            </Sheet.Body><Sheet.Footer>
              <Sheet.Close class={buttonVariants({ variant: 'outline' })}>
                {t.close}
              </Sheet.Close>
            </Sheet.Footer>
          </Sheet.Content>
        </Sheet.Root>
      </div>
    {/if}
  </div>
  <div class="min-h-4xl rounded-md border border-rule">
    {#if loading}
      <div role="status" class="grid gap-md p-lg">
        <span>{t.loading}</span>{#each [1, 2, 3] as item (item)}<div
            class="h-xl rounded-md bg-surface-sunken"
          ></div>{/each}
      </div>
    {:else if error}
      <div role="alert" class="grid justify-items-start gap-sm p-lg">
        <p class="flex gap-sm text-error">
          <CircleAlert aria-hidden="true" />{error.message || t.error}
        </p>
        {#if error.requestId}<p class="text-body-sm">
            {t.requestId}: {error.requestId}
          </p>{/if}<Button variant="outline" onclick={retry}>{t.retry}</Button>
      </div>
    {:else if rows.length === 0}
      <div class="grid justify-items-start gap-sm p-lg">
        <p>{filtered ? t.filteredEmpty : t.empty}</p>
        {#if filtered}<Button variant="outline" onclick={clear}>
            {t.clear}
          </Button>{/if}
      </div>
    {:else}
      <table class="hidden w-full text-left md:table">
        <thead>
          <tr class="border-b border-rule">
            {#each columns as col (col.label)}<th
                scope="col"
                class="p-md text-label-sm"
              >
                {col.label}
              </th>{/each}<th scope="col" class="p-md">
              <span class="sr-only">{t.actionsHeading}</span>
            </th>
          </tr>
        </thead><tbody>
          {#each rows as row (rowKey(row))}<tr
              class="border-b border-rule last:border-0"
            >
              {#each columns as col (col.label)}<td class="p-md">
                  {@render col.cell(row)}
                </td>{/each}<td class="p-sm">
                <Menu.Root>
                  <Menu.Trigger
                    class={buttonVariants({ variant: 'ghost', size: 'icon' })}
                    aria-label={t.actions(rowTitle(row))}
                  >
                    ⋯
                  </Menu.Trigger><Menu.Content>
                    {@render actions(row)}
                  </Menu.Content>
                </Menu.Root>
              </td>
            </tr>{/each}
        </tbody>
      </table>
      <ul class="grid gap-sm p-sm md:hidden">
        {#each rows as row (rowKey(row))}<li
            class="min-w-0 rounded-md border border-rule p-md"
          >
            <div class="flex items-start justify-between gap-sm">
              <dl class="grid min-w-0 gap-sm">
                {#each columns as col (col.label)}<div>
                    <dt class="text-label-sm text-muted">{col.label}</dt>
                    <dd class="break-words">{@render col.cell(row)}</dd>
                  </div>{/each}
              </dl>
              <Menu.Root>
                <Menu.Trigger
                  class={buttonVariants({ variant: 'ghost', size: 'icon' })}
                  aria-label={t.actions(rowTitle(row))}
                >
                  ⋯
                </Menu.Trigger><Menu.Content>
                  {@render actions(row)}
                </Menu.Content>
              </Menu.Root>
            </div>
          </li>{/each}
      </ul>
    {/if}
  </div>
  <div class="flex flex-wrap items-end justify-between gap-md">
    <p aria-live="polite" aria-atomic="true" class="text-body-sm">
      {#if !loading && !error}{t.range(start, end, total)}{/if}
    </p>
    <div class="flex flex-wrap items-end gap-sm">
      <label class="grid gap-xs text-label-sm">
        {t.pageSize}<select
          class="min-h-touch-target rounded-md border border-subtle bg-surface px-sm"
          value={String(pageSize)}
          onchange={(event) =>
            navigate({ pageSize: event.currentTarget.value, page: null })}
        >
          {#each [10, 20, 50] as size (size)}<option value={String(size)}>
              {size}
            </option>{/each}
        </select>
      </label><Button
        variant="outline"
        disabled={currentPage <= 1 || loading}
        onclick={() => navigate({ page: String(currentPage - 1) })}
      >
        {t.previous}
      </Button><Button
        variant="outline"
        disabled={currentPage * pageSize >= total || loading}
        onclick={() => navigate({ page: String(currentPage + 1) })}
      >
        {t.next}
      </Button>
    </div>
  </div>
</div>
