<script lang="ts">
  import { page } from '$app/state';
  import {
    dataTableDemoText as d,
    dataTableText as t,
  } from '@fo/shared/ui-text/data-table';
  import DataTable from '$lib/components/admin/data-table/data-table.svelte';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  type Row = { id: string; name: string; status: string };
  let state = $state('ready');
  const items: Row[] = Array.from({ length: 134 }, (_, i) => ({
    id: String(i + 1),
    name: d.title(i + 1),
    status: i % 2 ? d.published : d.draft,
  }));
  let filtered = $derived(
    items.filter(
      (item) =>
        item.name
          .toLowerCase()
          .includes((page.url.searchParams.get('q') ?? '').toLowerCase()) &&
        (!page.url.searchParams.get('status') ||
          item.status === page.url.searchParams.get('status')),
    ),
  );
  let currentPage = $derived(
    Math.max(1, Number(page.url.searchParams.get('page')) || 1),
  );
  let size = $derived(
    Math.min(
      50,
      Math.max(1, Number(page.url.searchParams.get('pageSize')) || 20),
    ),
  );
  let shown = $derived(
    state === 'empty'
      ? []
      : filtered.slice((currentPage - 1) * size, currentPage * size),
  );
  const filters = [
    {
      key: 'status',
      label: d.status,
      options: [
        { value: '', label: d.all },
        { value: d.draft, label: d.draft },
        { value: d.published, label: d.published },
      ],
    },
  ];
</script>

{#snippet name(row: Row)}{row.name}{/snippet}
{#snippet status(row: Row)}{row.status}{/snippet}
{#snippet actions(row: Row)}<Menu.Item
    onclick={() => {
      void row;
    }}
  >
    {d.action}
  </Menu.Item>{/snippet}
<section
  class="grid gap-md border-b border-rule py-xl"
  aria-labelledby="t08-title"
>
  <h3 id="t08-title" class="text-ui-section">{d.heading}</h3>
  <label class="grid justify-items-start gap-xs text-label-sm">
    {d.state}<select
      class="min-h-touch-target rounded-md border border-subtle bg-surface px-sm"
      bind:value={state}
    >
      <option value="ready">{d.ready}</option><option value="loading">
        {d.loading}
      </option><option value="empty">{d.empty}</option><option value="error">
        {d.error}
      </option>
    </select>
  </label>
  <DataTable
    rows={shown}
    total={state === 'empty' ? 0 : filtered.length}
    columns={[
      { label: d.name, cell: name },
      { label: d.status, cell: status },
    ]}
    rowTitle={(row) => row.name}
    rowKey={(row) => row.id}
    {actions}
    {filters}
    loading={state === 'loading'}
    error={state === 'error'
      ? {
          message: t.error,
          requestId: 'demo-123',
        }
      : null}
    retry={() => (state = 'ready')}
    searchLabel={d.search}
  />
</section>
