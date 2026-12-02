<script lang="ts" generics="T extends { id: string }">
  import type { Snippet } from 'svelte';
  import { tick, untrack, onDestroy } from 'svelte';
  import { reconcile } from './order';
  import {
    dndzone,
    SHADOW_ITEM_MARKER_PROPERTY_NAME,
    type DndEvent,
    type Options,
    type DndZoneAttributes,
  } from 'svelte-dnd-action';
  import type { ActionReturn } from 'svelte/action';
  import { flip } from 'svelte/animate';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import Button from '$lib/components/ui/button/button.svelte';
  import { reorderText as t } from '@fo/shared/ui-text/reorder';

  // T23 y T25: save recibe el orden completo de identificadores.
  // El padre actualiza items al confirmar; si vuelve a pasar el orden viejo, se muestra el viejo.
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
  // CSS enter curve: cubic-bezier(0.16, 1, 0.3, 1).
  function enterCurve(x: number) {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i++) {
      const t = (low + high) / 2;
      const value =
        3 * (1 - t) ** 2 * t * 0.16 + 3 * (1 - t) * t ** 2 * 0.3 + t ** 3;
      if (value < x) low = t;
      else high = t;
    }
    const t = (low + high) / 2;
    return 3 * (1 - t) ** 2 * t + 3 * (1 - t) * t ** 2 + t ** 3;
  }
  let ordered = $state<T[]>(untrack(() => [...items]));
  let previous = $state<T[]>(untrack(() => [...items]));
  let saving = $state(false);
  let announcement = $state('');
  let failed = $state(false);
  let root: HTMLElement;
  let pendingItems: T[] | undefined;
  let shadowHeight = $state(44);
  let reduced = $state(false);
  $effect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      reduced = media.matches;
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  });
  function pointerZone(
    node: HTMLElement,
    options: Options<T>,
  ): ActionReturn<Options<T>, DndZoneAttributes<T>> {
    let current = options;
    let active = false;
    const zone = dndzone(node, { ...current, dragDisabled: true });
    const start = (event: Event) => {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest('[data-drag-handle]')
      )
        return;
      active = true;
      zone.update?.({ ...current, dragDisabled: !!current.dragDisabled });
    };
    const stop = () => {
      active = false;
      zone.update?.({ ...current, dragDisabled: true });
    };
    node.addEventListener('mousedown', start, true);
    node.addEventListener('touchstart', start, {
      capture: true,
      passive: true,
    });
    window.addEventListener('mouseup', stop);
    window.addEventListener('touchend', stop);
    return {
      update(next: Options<T>) {
        current = next;
        zone.update?.({
          ...current,
          dragDisabled: !active || !!current.dragDisabled,
        });
      },
      destroy() {
        node.removeEventListener('mousedown', start, true);
        node.removeEventListener('touchstart', start, true);
        window.removeEventListener('mouseup', stop);
        window.removeEventListener('touchend', stop);
        zone.destroy?.();
      },
    };
  }
  let dragging = false;
  let dragFocus: Element | null = null;
  let mounted = true;
  onDestroy(() => {
    mounted = false;
  });
  async function announce(message: string) {
    announcement = '';
    await tick();
    if (mounted) announcement = message;
  }

  $effect(() => {
    const incoming = items;
    untrack(() => {
      if (dragging) pendingItems = [...incoming];
      else if (saving) {
        pendingItems = [...incoming];
        ordered = reconcile(ordered, incoming);
      } else {
        ordered = [...incoming];
        previous = [...incoming];
      }
    });
  });

  async function persist(
    next: T[],
    id: string,
    focusAction: string,
    initialFocus: Element | null,
  ) {
    if (saving || disabled) return;
    const old = [...previous];
    ordered = next;
    saving = true;
    failed = false;
    try {
      await save(next.map((item) => item.id));
      previous = reconcile(next, pendingItems ?? next);
      ordered = [...previous];
      const moved = ordered.find((item) => item.id === id);
      if (moved)
        void announce(
          `${label(moved)}. ${t.position(ordered.indexOf(moved) + 1, ordered.length)}`,
        );
    } catch {
      ordered = reconcile(old, pendingItems ?? old);
      previous = [...ordered];
      failed = true;
      void announce(t.failure);
    } finally {
      saving = false;
      pendingItems = undefined;
      await focusOrder(id, focusAction, initialFocus);
    }
  }
  async function focusOrder(
    id: string,
    action: string,
    initialFocus: Element | null,
  ) {
    await tick();
    if (!mounted) return;
    const active = document.activeElement;
    if (
      active &&
      active !== document.body &&
      active.isConnected &&
      active !== initialFocus
    )
      return;
    const row = Array.from(
      root.querySelectorAll<HTMLElement>('[data-item-id]'),
    ).find((el) => el.dataset.itemId === id);
    const button =
      row?.querySelector<HTMLButtonElement>(
        `[data-action="${action}"]:not(:disabled)`,
      ) ??
      row?.querySelector<HTMLButtonElement>(
        `[data-action="${action === 'before' ? 'after' : 'before'}"]:not(:disabled)`,
      );
    button?.focus();
  }
  function move(index: number, offset: number) {
    if (saving || disabled) return;
    const next = [...ordered];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(index + offset, 0, item);
    void persist(
      next,
      item.id,
      offset < 0 ? 'before' : 'after',
      document.activeElement,
    );
  }
  function consider(event: CustomEvent<DndEvent<T>>) {
    if (!dragging) {
      dragFocus = document.activeElement;
      const row = Array.from(
        root.querySelectorAll<HTMLElement>('[data-item-id]'),
      ).find(
        (element) => element.dataset.itemId === String(event.detail.info.id),
      );
      shadowHeight = row?.getBoundingClientRect().height ?? shadowHeight;
    }
    dragging = true;
    ordered = event.detail.items;
  }
  function finalize(event: CustomEvent<DndEvent<T>>) {
    dragging = false;
    const next = reconcile(event.detail.items, pendingItems ?? previous);
    previous = reconcile(previous, pendingItems ?? previous);
    pendingItems = undefined;
    if (
      next.map((item) => item.id).join('|') ===
      previous.map((item) => item.id).join('|')
    ) {
      ordered = [...previous];
      void focusOrder(String(event.detail.info.id), 'before', dragFocus);
      return;
    }
    void persist(next, String(event.detail.info.id), 'before', dragFocus);
  }
</script>

<div bind:this={root}>
  <p class="text-body-sm text-muted">{t.instructions}</p>
  <div aria-live="polite" aria-atomic="true" class="sr-only">
    {announcement}
  </div>
  <div
    role="list"
    class="mt-md grid gap-sm {grid ? 'md:grid-cols-3' : ''}"
    use:pointerZone={{
      items: ordered,
      dragDisabled: disabled || saving,
      autoAriaDisabled: true,
      zoneTabIndex: -1,
      zoneItemTabIndex: -1,
      flipDurationMs: reduced ? 0 : 220,
      delayTouchStart: 300,
      dropFromOthersDisabled: true,
      dropAnimationDisabled: true,
      dropTargetStyle: {},
      transformDraggedElement: (element) =>
        element?.classList.add('shadow-float', 'outline-none'),
    }}
    onconsider={consider}
    onfinalize={finalize}
  >
    {#each ordered as item, index (item.id)}
      <div
        animate:flip={{ duration: reduced ? 0 : 220, easing: enterCurve }}
        role={item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]
          ? undefined
          : 'listitem'}
        inert={!!item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]}
        aria-hidden={item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]
          ? 'true'
          : undefined}
        data-is-dnd-shadow-item-hint={item[
          SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T
        ]
          ? 'true'
          : undefined}
        style:height={item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]
          ? `${shadowHeight}px`
          : undefined}
        data-item-id={item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]
          ? undefined
          : item.id}
        class="min-w-0 rounded-md border border-rule bg-surface p-sm"
      >
        {#if !item[SHADOW_ITEM_MARKER_PROPERTY_NAME as keyof T]}
          <div class="flex min-w-0 items-center gap-sm">
            <div
              data-drag-handle
              aria-hidden="true"
              class="flex min-h-touch-target min-w-touch-target shrink-0 cursor-grab items-center justify-center text-muted"
            >
              <GripVertical aria-hidden="true" />
            </div>
            <div class="min-w-0 flex-1">{@render children(item)}</div>
          </div>
          <div class="mt-sm flex flex-wrap gap-sm">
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
        {/if}
      </div>
    {/each}
  </div>
  {#if failed}<p class="mt-sm flex items-center gap-sm text-body-sm text-error">
      <CircleAlert aria-hidden="true" />{t.failure}
    </p>{/if}
  {#if saving}<p class="text-body-sm text-muted" role="status">
      {t.saving}
    </p>{/if}
</div>

<style>
  :global(#dnd-action-dragged-el:focus-visible) {
    outline: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    :global(#dnd-action-dragged-el > div) {
      translate: 0 -2px;
    }
  }
</style>
