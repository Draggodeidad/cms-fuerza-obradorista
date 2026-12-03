<script lang="ts">
  import type { AuditLogItem } from '@fo/shared/schemas/audit';
  import { auditText as t } from '@fo/shared/ui-text/audit';
  import { Button } from '$lib/components/ui/button';
  let {
    row,
    filter,
  }: { row: AuditLogItem; filter: (values: Record<string, string>) => void } =
    $props();
  const detailId = $props.id();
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

<Button
  variant="ghost"
  aria-expanded={open}
  aria-controls={detailId}
  onclick={() => (open = !open)}
>
  {open ? t.closeDetail : t.detail}
</Button>
<div
  id={detailId}
  hidden={!open}
  class="grid min-w-0 gap-sm pt-sm text-body-sm"
>
  <p><strong>{t.ip}:</strong> {row.ipAddress ?? t.unavailable}</p>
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
        onclick={() => filter({ userId: row.userId! })}
      >
        {t.filterUser}
      </Button>{/if}
    {#if row.entityId}<Button
        variant="outline"
        onclick={() =>
          filter({ entityType: row.entityType, entityId: row.entityId! })}
      >
        {t.filterEntity}
      </Button>{/if}
  </div>
</div>
