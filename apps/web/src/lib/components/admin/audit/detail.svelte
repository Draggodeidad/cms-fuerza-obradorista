<script lang="ts">
  import type { AuditLogItem } from '@fo/shared/schemas/audit';
  import { auditText as t } from '@fo/shared/ui-text/audit';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { formatDate, utcToLocal } from '$lib/format';
  let {
    row,
    filter,
  }: { row: AuditLogItem; filter: (values: Record<string, string>) => void } =
    $props();
  let open = $state(false);
  let target = $derived(
    row.entityId
      ? (
          {
            post: `/admin/notas/${encodeURIComponent(row.entityId)}`,
            album: `/admin/galeria/${encodeURIComponent(row.entityId)}`,
            media: `/admin/medios?media=${encodeURIComponent(row.entityId)}`,
            user: '/admin/usuarios',
          } as Record<string, string>
        )[row.entityType]
      : undefined,
  );
  function label(key: string): string {
    return (
      (t.fieldNames as Record<string, string>)[key] ??
      key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')
    );
  }
  function value(input: unknown): string {
    if (input === null || input === undefined) return t.unavailable;
    if (typeof input === 'boolean') return input ? t.yes : t.no;
    if (Array.isArray(input)) return input.map(value).join(', ');
    if (typeof input === 'object')
      return Object.entries(input)
        .map(([key, item]) => `${label(key)}: ${value(item)}`)
        .join('; ');
    return String(input);
  }
  function metadataValue(key: string, input: unknown): string {
    if (key === 'change' && typeof input === 'string')
      return (t.changes as Record<string, string>)[input] ?? value(input);
    if (
      row.action === 'role_change' &&
      (key === 'from' || key === 'to') &&
      typeof input === 'string'
    )
      return (t.roles as Record<string, string>)[input] ?? value(input);
    if (key === 'fields' && Array.isArray(input))
      return input
        .map((item) => (typeof item === 'string' ? label(item) : value(item)))
        .join(', ');
    return value(input);
  }
  function metadataLabel(key: string): string {
    if (key === 'fields') return t.fields;
    if (key === 'change') return t.change;
    if (row.action === 'role_change' && key === 'from') return t.fromRole;
    if (row.action === 'role_change' && key === 'to') return t.toRole;
    return label(key);
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>
    {t.detail}
  </Dialog.Trigger>
  <Dialog.Content
    class="max-sm:inset-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none"
  >
    <Dialog.Header>
      <Dialog.Title>{t.detailTitle}</Dialog.Title><Dialog.Description>
        {row.summary ?? t.unknown}
      </Dialog.Description>
    </Dialog.Header>
    <dl class="grid gap-sm break-words">
      <div>
        <dt class="font-semibold">{t.date}</dt>
        <dd>
          {formatDate(row.createdAt)} · {utcToLocal(row.createdAt).slice(11)}
        </dd>
      </div>
      <div>
        <dt class="font-semibold">{t.action}</dt>
        <dd>{t.actions[row.action]}</dd>
      </div>
      <div>
        <dt class="font-semibold">{t.actor}</dt>
        <dd>{row.userEmail ?? t.system}</dd>
      </div>
      <div>
        <dt class="font-semibold">{t.entity}</dt>
        <dd>{t.entities[row.entityType]}</dd>
      </div>
      <div>
        <dt class="font-semibold">{t.ip}</dt>
        <dd>{row.ipAddress ?? t.unavailable}</dd>
      </div>
    </dl>
    {#if row.metadata && Object.keys(row.metadata).length}
      <p class="font-semibold">{t.metadata}</p>
      <dl class="grid gap-xs">
        {#each Object.entries(row.metadata) as [key, item] (key)}<div
            class="break-words"
          >
            <dt class="font-semibold">{metadataLabel(key)}</dt>
            <dd>
              {#if key === 'fields' && Array.isArray(item)}<ul
                  class="list-disc pl-lg"
                >
                  {#each item as field, index (index)}<li>
                      {typeof field === 'string' ? label(field) : value(field)}
                    </li>{/each}
                </ul>{:else}{metadataValue(key, item)}{/if}
            </dd>
          </div>{/each}
      </dl>
    {/if}
    <div class="flex flex-wrap gap-sm">
      {#if target}<Button href={target} variant="outline">{t.view}</Button>{/if}
      {#if row.userId}<Button
          variant="outline"
          onclick={() => {
            open = false;
            filter({ userId: row.userId! });
          }}
        >
          {t.filterUser}
        </Button>{/if}
      {#if row.entityId}<Button
          variant="outline"
          onclick={() => {
            open = false;
            filter({ entityType: row.entityType, entityId: row.entityId! });
          }}
        >
          {t.filterEntity}
        </Button>{/if}
    </div>
  </Dialog.Content>
</Dialog.Root>
