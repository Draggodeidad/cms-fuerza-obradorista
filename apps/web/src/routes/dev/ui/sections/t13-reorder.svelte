<script lang="ts">
  import Reorder from '$lib/components/admin/reorder/reorder.svelte';
  import { reconcile } from '$lib/components/admin/reorder/order';
  import { reorderDemoText as t } from '@fo/shared/ui-text/reorder';
  import Checkbox from '$lib/components/ui/checkbox/checkbox.svelte';
  import Button from '$lib/components/ui/button/button.svelte';
  let fail = $state(false);
  let showList = $state(true);
  let savedIds = $state<string[]>([]);
  let items = $state<{ id: string; name: string }[]>(
    t.items.map((name, index) => ({ id: String(index), name })),
  );
  function updateItems() {
    items = [
      { ...items[1]!, name: `${items[1]!.name} actualizada` },
      items[0]!,
      { id: 'new', name: 'Nueva' },
    ];
  }
  async function save(ids: string[]) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (fail) throw new Error();
    const preferred = ids.flatMap((id) => {
      const item = items.find((entry) => entry.id === id);
      return item ? [item] : [];
    });
    items = reconcile(preferred, items);
    savedIds = ids;
  }
</script>

<section
  data-saved-ids={savedIds.join(',')}
  data-input-ids={items.map((item) => item.id).join(',')}
  class="border-b border-rule py-xl"
  aria-labelledby="t13-title"
>
  <h3 id="t13-title" class="text-ui-section">{t.title}</h3>
  <label class="my-md flex min-h-touch-target items-center gap-sm">
    <Checkbox bind:checked={fail} />{t.failure}
  </label>
  <div class="mb-md flex flex-wrap gap-sm">
    <Button variant="outline" onclick={updateItems}>{t.update}</Button>
    <Button variant="outline" onclick={() => (showList = !showList)}>
      {showList ? t.hide : t.show}
    </Button>
  </div>
  {#if showList}
    <div id="t13-list">
      <Reorder {items} {save} label={(item) => item.name}>
        {#snippet children(item)}
          <div class="flex flex-wrap items-center gap-sm">
            <span>{item.name}</span><Button variant="outline">
              {t.action}
            </Button>
          </div>
        {/snippet}
      </Reorder>
    </div>
  {/if}
  <h3 class="mt-xl text-ui-section">{t.grid}</h3>
  <div id="t13-grid" class="mt-md">
    <Reorder {items} {save} grid label={(item) => item.name}>
      {#snippet children(item)}<div
          class="flex aspect-video items-center justify-center bg-surface-sunken text-muted"
        >
          {t.photo}
        </div>
        <span>{item.name}</span>{/snippet}
    </Reorder>
  </div>
  <h3 class="mt-xl text-ui-section">{t.disabled}</h3>
  <Reorder {items} {save} disabled label={(item) => item.name}>
    {#snippet children(item)}<span>{item.name}</span>{/snippet}
  </Reorder>
  <h3 class="mt-xl text-ui-section">{t.empty}</h3>
  <Reorder
    items={[]}
    {save}
    label={(item: { id: string; name: string }) => item.name}
  >
    {#snippet children(item)}<span>{item.name}</span>{/snippet}
  </Reorder>
</section>
