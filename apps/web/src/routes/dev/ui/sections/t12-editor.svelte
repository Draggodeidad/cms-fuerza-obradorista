<script lang="ts">
  import {
    contentDocumentSchema,
    type ContentDocument,
  } from '@fo/shared/content/schema';
  import { editorDemoText as t } from '@fo/shared/ui-text/editor';
  import { demoDocument } from '$lib/content/demo-source';
  import Editor from '$lib/components/admin/editor/editor.svelte';
  let scenario = $state('empty');
  let value = $state<ContentDocument>({ type: 'doc', content: [] });
  let valid = $state(true);
  let show = $state(false);
  function setScenario(next: string) {
    scenario = next;
    const full = contentDocumentSchema.parse(demoDocument);
    const image = full.content.find((node) => node.type === 'image');
    const embed = full.content.find((node) => node.type === 'embed');
    value =
      next === 'complete'
        ? full
        : next === 'image' && image
          ? { type: 'doc', content: [image] }
          : next === 'missing' && image?.type === 'image'
            ? {
                type: 'doc',
                content: [
                  {
                    ...image,
                    attrs: {
                      ...image.attrs,
                      mediaId: '019ab4d5-1234-7000-8000-000000000002',
                    },
                  },
                ],
              }
            : next === 'embed' && embed
              ? { type: 'doc', content: [embed] }
              : { type: 'doc', content: [] };
    show = false;
  }
</script>

<section class="flex flex-col gap-md py-xl">
  <h3 class="text-ui-section">{t.heading}</h3>
  <label for="t12-scenario">{t.scenario}</label>
  <select
    id="t12-scenario"
    value={scenario}
    onchange={(event) => setScenario(event.currentTarget.value)}
  >
    <option value="empty">{t.empty}</option><option value="complete">
      {t.complete}
    </option><option value="image">{t.image}</option><option value="missing">
      {t.missing}
    </option><option value="embed">{t.embed}</option>
  </select>
  <div class="t12-editor-reserve" class:empty={scenario === 'empty'}>
    {#key scenario}<Editor
        id="t12-content"
        label={t.label}
        userId="demo"
        isAdmin
        bind:value
        bind:valid
      />{/key}
  </div>
  <button
    class="min-h-touch-target self-start underline"
    type="button"
    onclick={() => (show = !show)}
  >
    {t.showJson}
  </button>
  {#if show}<pre data-testid="t12-json">{JSON.stringify(
        value,
        null,
        2,
      )}</pre>{/if}
</section>

<style>
  /* La acción fija de la demo T05 no pertenece al editor que se está probando. */
  :global(body:has(#t12 .toolbar-visible) #t05 .fixed) {
    display: none;
  }
  .t12-editor-reserve {
    min-height: calc(var(--spacing-4xl) * 3);
  }
  .t12-editor-reserve.empty {
    height: calc(var(--spacing-4xl) * 3);
  }
</style>
