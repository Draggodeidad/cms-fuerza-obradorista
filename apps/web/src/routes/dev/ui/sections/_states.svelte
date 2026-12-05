<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Button } from '$lib/components/ui/button';
  import * as Table from '$lib/components/ui/table';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import EmptyState from '$lib/components/admin/base/empty-state.svelte';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import LoadingSkeleton from '$lib/components/admin/base/loading-skeleton.svelte';
  const rows = [
    { title: t.rowLong, status: 'draft' },
    { title: t.rowTwo, status: 'published' },
    { title: t.rowThree, status: 'archived' },
  ] as const;
</script>

<section class="border-b border-rule py-xl" id="states">
  <h2 class="text-ui-section">{t.states}</h2>
  <div class="mt-md grid min-w-0 gap-lg">
    <div>
      <h3 class="text-label-md">{t.table}</h3>
      <Table.Root class="mt-sm">
        <Table.Header>
          <Table.Row><Table.Head>{t.column}</Table.Head></Table.Row>
        </Table.Header><Table.Body>
          <Table.Row><Table.Cell>{t.empty}</Table.Cell></Table.Row>
        </Table.Body>
      </Table.Root>
    </div>
    <div class="min-w-0">
      <h3 class="text-label-md">{t.tableRows}</h3>
      <div class="hidden min-w-0 overflow-x-auto md:block">
        <Table.Root class="mt-sm min-w-form-max">
          <Table.Header>
            <Table.Row>
              <Table.Head>{t.column}</Table.Head><Table.Head>
                {t.statusColumn}
              </Table.Head><Table.Head>{t.dateColumn}</Table.Head><Table.Head>
                {t.actionsColumn}
              </Table.Head>
            </Table.Row>
          </Table.Header><Table.Body>
            {#each rows as row (row.title)}<Table.Row>
                <Table.Cell class="whitespace-normal">
                  {row.title}
                </Table.Cell><Table.Cell>
                  <StatusBadge status={row.status} />
                </Table.Cell><Table.Cell>{t.sampleDate}</Table.Cell><Table.Cell>
                  <Menu.Root>
                    <Menu.Trigger>
                      {#snippet child({ props })}<Button
                          variant="ghost"
                          {...props}
                          aria-label={`${t.menu}: ${row.title}`}
                        >
                          {t.menu}
                        </Button>{/snippet}
                    </Menu.Trigger><Menu.Content>
                      <Menu.Item>{t.edit}</Menu.Item><Menu.Item>
                        {t.archive}
                      </Menu.Item>
                    </Menu.Content>
                  </Menu.Root>
                </Table.Cell>
              </Table.Row>{/each}
          </Table.Body>
        </Table.Root>
      </div>
    </div>
    <div class="grid gap-sm md:hidden">
      {#each rows as row (row.title)}<article
          class="grid gap-sm rounded-md border border-rule p-md"
        >
          <h4 class="text-label-md">{row.title}</h4>
          <div class="flex flex-wrap items-center gap-sm">
            <StatusBadge status={row.status} /><span class="text-body-sm">
              {t.sampleDate}
            </span>
          </div>
          <Menu.Root>
            <Menu.Trigger>
              {#snippet child({ props })}<Button
                  variant="outline"
                  {...props}
                  aria-label={`${t.menu}: ${row.title}`}
                >
                  {t.menu}
                </Button>{/snippet}
            </Menu.Trigger><Menu.Content>
              <Menu.Item>{t.edit}</Menu.Item><Menu.Item>{t.archive}</Menu.Item>
            </Menu.Content>
          </Menu.Root>
        </article>{/each}
    </div>
    <EmptyState title={t.empty} description={t.emptyHelp}>
      {#snippet actions()}<Button>{t.create}</Button>{/snippet}
    </EmptyState>
    {#each [{ variant: 'list', label: t.loadingList }, { variant: 'table', label: t.loadingTable }, { variant: 'form', label: t.loadingForm }] as item (item.variant)}<LoadingSkeleton
        label={item.label}
        variant={item.variant as 'list' | 'table' | 'form'}
      />{/each}
    <ErrorNotice message={t.loadError} onRetry={() => {}} />
  </div>
</section>
