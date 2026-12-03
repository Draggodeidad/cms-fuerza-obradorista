<script lang="ts" generics="Row">
  /**
   * rows y total provienen de la API ya paginados y en su orden fijo; nunca se
   * ordenan en cliente. columns recibe fragmentos por fila; rowTitle identifica
   * cada menú, actions define sus opciones y filters describe la consulta.
   * loading, error y retry representan el estado de la petición del consumidor.
   * page y pageSize se normalizan con normalizePagination antes de consultar.
   * search configura parámetro y etiqueta, o false; filters acepta opciones o
   * field (snippet con value y set). emptyText y filteredEmptyText personalizan vacíos.
   * Los parámetros se conservan en la URL; la API mantiene su orden fijo.
   */
  import type { Snippet } from 'svelte';
  import { goto, beforeNavigate } from '$app/navigation';
  import { normalizePagination } from './pagination';
  import { Input } from '$lib/components/ui/input';
  import * as Select from '$lib/components/ui/select';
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
    options?: { value: string; label: string }[];
    field?: Snippet<[{ value: string; set: (value: string) => void }]>;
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
    search = { param: 'q', label: t.search },
    emptyText = t.empty,
    filteredEmptyText = t.filteredEmpty,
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
    search?: { param: string; label: string } | false;
    emptyText?: string;
    filteredEmptyText?: string;
  } = $props();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let urlQuery = $derived(
    search ? (route.url.searchParams.get(search.param) ?? '') : '',
  );
  let query = $derived(urlQuery);
  let pagination = $derived(normalizePagination(route.url.searchParams));
  let currentPage = $derived(pagination.page);
  let pageSize = $derived(pagination.pageSize);
  let pages = $derived(Math.max(1, Math.ceil(total / pageSize)));
  beforeNavigate(() => clearTimeout(timer));
  $effect(() => {
    const params = route.url.searchParams;
    const correction: Record<string, string | null> = {};
    if (params.has('page') && params.get('page') !== String(currentPage))
      correction.page = String(currentPage);
    if (params.has('pageSize') && params.get('pageSize') !== String(pageSize))
      correction.pageSize = String(pageSize);
    if (!loading && !error && total > 0 && currentPage > pages)
      correction.page = String(pages);
    if (Object.keys(correction).length) navigate(correction, true);
  });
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
    clearTimeout(timer);
    const url = new URL(route.url.href);
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    // La URL actual ya incluye el base path resuelto por SvelteKit.
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    void goto(url, { replace: replaceState, reset: false });
  }
  function searchInput(value: string) {
    query = value;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (search)
        navigate({ [search.param]: value.trim() || null, page: null }, true);
    }, 350);
  }
  function clear() {
    clearTimeout(timer);
    query = '';
    navigate(
      Object.fromEntries(
        [
          ...(search ? [search.param] : []),
          'page',
          ...filters.map((f) => f.key),
        ].map((key) => [key, null]),
      ),
    );
  }
</script>

{#snippet filterFields()}
  {#each filters as filter (filter.key)}
    {#if filter.field}
      {@render filter.field({
        value: route.url.searchParams.get(filter.key) ?? '',
        set: (value) => navigate({ [filter.key]: value || null, page: null }),
      })}
    {:else}
      <div class="grid gap-xs text-label-sm">
        <span>{filter.label}</span>
        <Select.Root
          type="single"
          value={route.url.searchParams.get(filter.key) || '__all'}
          onValueChange={(value) =>
            navigate({
              [filter.key]: value === '__all' ? null : value,
              page: null,
            })}
        >
          <Select.Trigger aria-label={filter.label}>
            {filter.options?.find(
              (option) =>
                option.value === (route.url.searchParams.get(filter.key) ?? ''),
            )?.label}
          </Select.Trigger>
          <Select.Content>
            {#each filter.options ?? [] as option (option.value)}<Select.Item
                value={option.value || '__all'}
                label={option.label}
              />{/each}
          </Select.Content>
        </Select.Root>
      </div>
    {/if}
  {/each}
{/snippet}
<div class="grid min-w-0 gap-md">
  <div class="flex flex-wrap items-end gap-sm">
    {#if search}
      <label class="grid min-w-0 flex-1 gap-xs text-label-sm">
        {search.label}
        <Input
          type="search"
          value={query}
          oninput={(event) => searchInput(event.currentTarget.value)}
        />
      </label>
    {/if}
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
  <div
    class:rounded-md={loading || error || rows.length === 0}
    class:border={loading || error || rows.length === 0}
    class:border-rule={loading || error || rows.length === 0}
    class="min-h-4xl md:rounded-md md:border md:border-rule"
  >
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
        <p>{filtered ? filteredEmptyText : emptyText}</p>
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
              </th>{/each}<th
              scope="col"
              class="w-px p-md text-right text-label-sm"
            >
              {t.actionsHeading}
            </th>
          </tr>
        </thead><tbody>
          {#each rows as row (rowKey(row))}<tr
              class="border-b border-rule last:border-0"
            >
              {#each columns as col (col.label)}<td class="p-md">
                  {@render col.cell(row)}
                </td>{/each}<td class="w-px p-sm text-right">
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
      <ul class="grid gap-sm md:hidden">
        {#each rows as row (rowKey(row))}<li
            class="min-w-0 rounded-md border border-rule p-md text-left"
          >
            <div class="flex items-start justify-between gap-sm">
              <dl class="flex min-w-0 flex-wrap items-center gap-sm">
                {#each columns.slice(0, 2) as col (col.label)}<div>
                    <dt class="sr-only">{col.label}</dt>
                    <dd class="break-words">{@render col.cell(row)}</dd>
                  </div>{/each}
                {#each columns.slice(2) as col (col.label)}<div
                    class="basis-full"
                  >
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
  <div class="grid gap-sm md:flex md:items-end md:justify-between md:gap-md">
    <div class="flex items-end justify-between gap-sm md:contents">
      <p aria-live="polite" aria-atomic="true" class="text-body-sm">
        {#if !loading && !error}{t.range(start, end, total)}{/if}
      </p>
      <div class="grid gap-xs text-label-sm">
        <span>{t.pageSize}</span>
        <Select.Root
          type="single"
          value={String(pageSize)}
          onValueChange={(value) => navigate({ pageSize: value, page: null })}
        >
          <Select.Trigger aria-label={t.pageSize}>{pageSize}</Select.Trigger>
          <Select.Content>
            {#each [...new Set( [10, 20, 50, pageSize] )].sort((a, b) => a - b) as size (size)}<Select.Item
                value={String(size)}
                label={String(size)}
              />{/each}
          </Select.Content>
        </Select.Root>
      </div>
    </div>
    <div class="flex items-center justify-between gap-sm md:justify-start">
      <span class="text-body-sm">{t.page(currentPage, pages)}</span>
      <Button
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
