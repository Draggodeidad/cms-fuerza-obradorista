<script lang="ts">
  import Reorder from '$lib/components/admin/reorder/reorder.svelte';
  import { reorderText as t } from '@fo/shared/ui-text/reorder';
  let fail = $state(false);
  let savedIds = $state<string[]>([]);
  const items = t.demoItems.map((name, index) => ({ id: String(index), name }));
  async function save(ids: string[]) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (fail) throw new Error();
    savedIds = ids;
  }
</script>

<section
  data-saved-ids={savedIds.join(',')}
  class="border-b border-rule py-xl"
  aria-labelledby="t13-title"
>
  <h3 id="t13-title" class="text-ui-section">{t.demoTitle}</h3>
  <label class="my-md flex min-h-touch-target items-center gap-sm">
    <input type="checkbox" bind:checked={fail} />{t.demoFailure}
  </label>
  <div id="t13-list">
    <Reorder {items} {save} label={(item) => item.name}>
      {#snippet children(item)}<span>{item.name}</span>{/snippet}
    </Reorder>
  </div>
  <h3 class="mt-xl text-ui-section">{t.demoGrid}</h3>
  <div id="t13-grid" class="mt-md">
    <Reorder {items} {save} grid label={(item) => item.name}>
      {#snippet children(item)}<span>{item.name}</span>{/snippet}
    </Reorder>
  </div>
</section>
