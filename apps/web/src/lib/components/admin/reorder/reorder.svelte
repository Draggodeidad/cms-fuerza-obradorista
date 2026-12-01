<script lang="ts" generics="T extends { id: string }">
  import type { Snippet } from 'svelte';
  import { tick, untrack } from 'svelte';
  import { dragHandle, dragHandleZone, type DndEvent } from 'svelte-dnd-action';
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import Button from '$lib/components/ui/button/button.svelte';
  import { reorderText as t } from '@fo/shared/ui-text/reorder';

  let {
    items,
    save,
    children,
    label,
    grid = false,
    disabled = false,
  }: {
    items: T[];
    save: (ids: string[]) => Promise<void>;
    children: Snippet<[T]>;
    label: (item: T) => string;
    grid?: boolean;
    disabled?: boolean;
  } = $props();
  let ordered = $state<T[]>(untrack(() => [...items]));
  let previous = $state<T[]>(untrack(() => [...items]));
  let saving = $state(false);
  let announcement = $state('');
  let failed = $state(false);
  let root: HTMLElement;
  let pendingItems: T[] | undefined;

  $effect(() => {
    const incoming = items;
    untrack(() => {
      if (saving) pendingItems = [...incoming];
      else {
        ordered = [...incoming];
        previous = [...incoming];
      }
    });
  });

  async function persist(next: T[], id: string, focusAction?: string) {
    if (saving || disabled) return;
    const old = [...previous];
    ordered = next;
    saving = true;
    failed = false;
    try {
      await save(next.map((item) => item.id));
      previous = [...next];
      announcement = `${label(next.find((item) => item.id === id)!)}. ${t.position(next.findIndex((item) => item.id === id) + 1, next.length)}`;
    } catch {
      ordered = old;
      failed = true;
      announcement = t.failure;
    } finally {
      saving = false;
      if (pendingItems) {
        ordered = pendingItems;
        previous = [...pendingItems];
        pendingItems = undefined;
      }
      if (focusAction) {
        await tick();
        const row = Array.from(
          root.querySelectorAll<HTMLElement>('[data-item-id]'),
        ).find((el) => el.dataset.itemId === id);
        const button =
          row?.querySelector<HTMLButtonElement>(
            `[data-action="${focusAction}"]:not(:disabled)`,
          ) ?? row?.querySelector<HTMLButtonElement>('button:not(:disabled)');
        button?.focus();
      }
    }
  }
  function move(index: number, offset: number) {
    if (saving || disabled) return;
    const next = [...ordered];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(index + offset, 0, item);
    void persist(next, item.id, offset < 0 ? 'before' : 'after');
  }
  function consider(event: CustomEvent<DndEvent<T>>) {
    ordered = event.detail.items;
  }
  function finalize(event: CustomEvent<DndEvent<T>>) {
    const next = event.detail.items;
    if (
      next.map((item) => item.id).join('|') ===
      previous.map((item) => item.id).join('|')
    ) {
      ordered = [...previous];
      return;
    }
    void persist(next, String(event.detail.info.id));
  }
</script>

<div bind:this={root}>
  <p class="text-body-sm text-muted">{t.instructions}</p>
  <div aria-live="polite" aria-atomic="true" class="sr-only">
    {announcement}
  </div>
  {#if failed}<p class="mt-sm text-body-sm text-error">{t.failure}</p>{/if}
  {#if saving}<p class="text-body-sm text-muted" role="status">
      {t.saving}
    </p>{/if}
  <div
    role="list"
    class="mt-md grid gap-sm {grid ? 'md:grid-cols-3' : ''}"
    use:dragHandleZone={{
      items: ordered,
      dragDisabled: disabled || saving,
      autoAriaDisabled: true,
      delayTouchStart: 300,
      dropFromOthersDisabled: true,
      dropAnimationDisabled: true,
      dropTargetStyle: {},
    }}
    onconsider={consider}
    onfinalize={finalize}
  >
    {#each ordered as item, index (item.id)}
      <div
        role="listitem"
        data-item-id={item.id}
        class="min-w-0 rounded-md border border-rule bg-surface p-sm"
      >
        <div class="flex min-w-0 items-center gap-sm">
          <div
            use:dragHandle
            aria-label={t.button(t.handle, label(item))}
            class="flex min-h-touch-target min-w-touch-target cursor-grab items-center justify-center text-muted"
          >
            <GripVertical aria-hidden="true" />
          </div>
          <div class="min-w-0 flex-1">{@render children(item)}</div>
        </div>
        <div class="flex flex-wrap gap-sm">
          <Button
            variant="outline"
            data-action="before"
            aria-label={t.button(t.before, label(item))}
            disabled={disabled || index === 0}
            aria-disabled={saving}
            onclick={() => move(index, -1)}
          >
            {t.before}
          </Button>
          <Button
            variant="outline"
            data-action="after"
            aria-label={t.button(t.after, label(item))}
            disabled={disabled || index === ordered.length - 1}
            aria-disabled={saving}
            onclick={() => move(index, 1)}
          >
            {t.after}
          </Button>
        </div>
      </div>
    {/each}
  </div>
</div>
