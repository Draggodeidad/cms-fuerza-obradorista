<script lang="ts">
  import { page } from '$app/state';
  import { untrack } from 'svelte';
  import { goto } from '$app/navigation';
  import { auditActions, auditEntityTypes } from '@fo/shared/enums';
  import {
    auditQuerySchema,
    auditLogPageSchema,
    type AuditLogItem,
  } from '@fo/shared/schemas/audit';
  import type { UserItem } from '@fo/shared/schemas/users';
  import { auditText as t } from '@fo/shared/ui-text/audit';
  import { call, createApi, errorsText, fieldErrors } from '$lib/api-client';
  import { eventDateToUtc, utcToLocal, formatDate } from '$lib/format';
  import { normalizePagination } from '$lib/components/admin/data-table/pagination';
  import DataTable from '$lib/components/admin/data-table/data-table.svelte';
  import Detail from '$lib/components/admin/audit/detail.svelte';
  import DateFilter from '$lib/components/admin/audit/date-filter.svelte';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  import { Input } from '$lib/components/ui/input';
  import * as Select from '$lib/components/ui/select';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import Activity from '@lucide/svelte/icons/activity';

  let rows = $state<AuditLogItem[]>([]);
  let users = $state<UserItem[]>([]);
  let userSearch = $state('');
  let total = $state(0);
  let loading = $state(true);
  let forbidden = $state(false);
  let validationRequestId = $state<string | null>(null);
  let error = $state<{ message: string; requestId?: string } | null>(null);
  let dateErrors = $state<Record<string, string>>({});
  let reload = $state(0);
  let sequence = 0;
  let userSequence = 0;
  let params = $derived(page.url.searchParams.toString());
  function filter(values: Record<string, string>) {
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.searchParams.delete('page');
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    void goto(url, { reset: false });
  }
  function dateInput(iso: string) {
    return iso && Number.isFinite(Date.parse(iso))
      ? utcToLocal(iso).slice(0, 10)
      : '';
  }
  function boundary(date: string, end: boolean) {
    if (!date) return '';
    if (!end) return eventDateToUtc(date);
    const next = new Date(Date.parse(`${date}T00:00:00Z`) + 86400000)
      .toISOString()
      .slice(0, 10);
    return new Date(Date.parse(eventDateToUtc(next)) - 1).toISOString();
  }
  async function load(queryString: string) {
    const current = ++sequence;
    const search = new URLSearchParams(queryString);
    const pagination = normalizePagination(search);
    const query = Object.fromEntries(
      ['userId', 'action', 'entityType', 'entityId', 'from', 'to'].flatMap(
        (key) => (search.get(key) ? [[key, search.get(key)!]] : []),
      ),
    );
    const parsed = auditQuerySchema.safeParse({ ...query, ...pagination });
    dateErrors = {};
    error = null;
    forbidden = false;
    validationRequestId = null;
    rows = [];
    total = 0;
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        dateErrors[String(issue.path[0])] = issue.message;
      error = {
        message: Object.values(dateErrors)[0] ?? errorsText.unexpected,
      };
      loading = false;
      return;
    }
    loading = true;
    let requestId: string | null = null;
    const fetcher: typeof fetch = async (input, init) => {
      const response = await fetch(input, init);
      requestId = response.headers.get('x-request-id');
      return response;
    };
    const result = await call(
      createApi(fetcher).api.admin['audit-log'].$get({
        query: {
          ...query,
          page: String(pagination.page),
          pageSize: String(pagination.pageSize),
        },
      }),
    );
    if (current !== sequence) return;
    if (result.ok) {
      const data = auditLogPageSchema.safeParse(result.data);
      if (data.success) {
        rows = data.data.items;
        total = data.data.total;
      } else error = { message: errorsText.unexpected };
    } else {
      const failure = result.error;
      if (failure.kind === 'api' && failure.code === 'FORBIDDEN') {
        forbidden = true;
        validationRequestId = requestId;
      } else if (
        failure.kind === 'api' &&
        failure.code === 'VALIDATION_ERROR'
      ) {
        validationRequestId = requestId;
        dateErrors = fieldErrors(failure.details, failure.message);
        if (!Object.keys(dateErrors).length) dateErrors.to = failure.message;
        error = {
          message: failure.message,
          ...(requestId ? { requestId } : {}),
        };
      } else if (failure.kind === 'session-expired')
        window.location.assign('/admin/login?redirectTo=%2Fadmin%2Fbitacora');
      else
        error = {
          message:
            failure.kind === 'api' || failure.kind === 'auth'
              ? failure.message
              : failure.kind === 'network'
                ? errorsText.network
                : errorsText.unexpected,
          ...(requestId ? { requestId } : {}),
        };
    }
    loading = false;
  }
  async function loadUsers(q: string) {
    const current = ++userSequence;
    const result = await call(
      createApi(fetch).api.admin.users.$get({ query: { q, pageSize: '50' } }),
    );
    if (current === userSequence && result.ok) users = result.data.items;
  }
  $effect(() => {
    void params;
    void reload;
    untrack(() => void load(params));
  });
  $effect(() => {
    const query = userSearch;
    const timer = setTimeout(() => void loadUsers(query), 250);
    return () => clearTimeout(timer);
  });
</script>

{#snippet fromField(field: { value: string; set: (value: string) => void })}
  <DateFilter
    label={t.from}
    value={dateInput(field.value)}
    error={dateErrors.from}
    set={(value) => field.set(boundary(value, false))}
  />
{/snippet}
{#snippet toField(field: { value: string; set: (value: string) => void })}
  <DateFilter
    label={t.to}
    value={dateInput(field.value)}
    error={dateErrors.to}
    set={(value) => field.set(boundary(value, true))}
  />
{/snippet}
{#snippet userField(field: { value: string; set: (value: string) => void })}
  <div class="flex flex-wrap items-end gap-sm text-label-sm">
    <label class="grid gap-xs">
      {t.userSearch}<Input type="search" bind:value={userSearch} />
    </label>
    <div class="grid gap-xs">
      <span>{t.user}</span><Select.Root
        type="single"
        value={field.value || '__all'}
        onValueChange={(value) => field.set(value === '__all' ? '' : value)}
      >
        <Select.Trigger aria-label={t.user}>
          {users.find((user) => user.id === field.value)?.email ??
            (field.value || t.all)}
        </Select.Trigger><Select.Content>
          <Select.Item
            value="__all"
            label={t.all}
          />{#each users as user (user.id)}<Select.Item
              value={user.id}
              label={`${user.name} · ${user.email}`}
            />{/each}
        </Select.Content>
      </Select.Root>
    </div>
  </div>
{/snippet}
{#snippet date(row: AuditLogItem)}<span>
    {formatDate(row.createdAt)} · {utcToLocal(row.createdAt).slice(11)}
  </span>{/snippet}
{#snippet action(row: AuditLogItem)}<span class="flex items-center gap-xs">
    <Activity aria-hidden="true" class="size-md" />{t.actions[row.action]}
  </span>{/snippet}
{#snippet actor(row: AuditLogItem)}<span
    class="inline-block min-w-3xl break-words"
  >
    {row.userEmail ?? t.system}
  </span>{/snippet}
{#snippet entity(row: AuditLogItem)}{t.entities[row.entityType]}{/snippet}
{#snippet summary(row: AuditLogItem)}<div class="min-w-0 break-words">
    {row.summary ?? t.unknown}<Detail {row} {filter} />
  </div>{/snippet}
{#snippet actions(row: AuditLogItem)}<Menu.Item
    onclick={() =>
      filter({ entityType: row.entityType, entityId: row.entityId ?? '' })}
  >
    {t.filterEntity}
  </Menu.Item>{/snippet}
<div class="grid gap-lg">
  <PageHeader title={t.title} description={t.description} />
  {#if forbidden}<div role="alert">
      <p>{t.forbidden}</p>
      {#if validationRequestId}<p class="text-body-sm">
          {t.requestId}: {validationRequestId}
        </p>{/if}
    </div>{:else}
    <section class="audit-region" aria-label={t.title}>
      <DataTable
        {rows}
        {total}
        columns={[
          { label: t.date, cell: date },
          { label: t.action, cell: action },
          { label: t.actor, cell: actor },
          { label: t.entity, cell: entity },
          { label: t.summary, cell: summary },
        ]}
        rowTitle={(row) => row.summary ?? t.actions[row.action]}
        rowKey={(row) => row.id}
        {actions}
        search={false}
        filters={[
          { key: 'userId', label: t.user, field: userField },
          {
            key: 'action',
            label: t.action,
            options: [
              { value: '', label: t.all },
              ...auditActions.map((value) => ({
                value,
                label: t.actions[value],
              })),
            ],
          },
          {
            key: 'entityType',
            label: t.entity,
            options: [
              { value: '', label: t.all },
              ...auditEntityTypes.map((value) => ({
                value,
                label: t.entities[value],
              })),
            ],
          },
          { key: 'entityId', label: t.entity, field: entityFilter },
          { key: 'from', label: t.from, field: fromField },
          { key: 'to', label: t.to, field: toField },
        ]}
        {loading}
        {error}
        retry={() => reload++}
        emptyText={t.empty}
        filteredEmptyText={t.empty}
      />
    </section>{/if}
</div>
{#snippet entityFilter(field: {
  value: string;
  set: (value: string) => void;
})}{#if field.value}<label class="grid gap-xs text-label-sm">
      {t.entity}<Input value={field.value} readonly />
    </label>{/if}{/snippet}

<style>
  .audit-region :global(td) {
    vertical-align: top;
  }
</style>
