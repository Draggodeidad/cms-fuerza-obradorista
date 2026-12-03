<script lang="ts">
  import { onMount } from 'svelte';
  import {
    contentDocumentSchema,
    type ContentDocument,
  } from '@fo/shared/content/schema';
  import { editorDemoText as t } from '@fo/shared/ui-text/editor';
  import { demoDocument } from '$lib/content/demo-source';
  import Editor from '$lib/components/admin/editor/editor.svelte';
  let scenario = $state('empty');
  let ready = $state(false);
  onMount(() => {
    const activate = () => {
      if (location.hash === '#t12') ready = true;
    };
    activate();
    window.addEventListener('hashchange', activate);
    return () => window.removeEventListener('hashchange', activate);
  });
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

<section onfocusin={() => (ready = true)} class="flex flex-col gap-md py-xl">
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
  {#if ready}
    {#key scenario}<Editor
        id="t12-content"
        label={t.label}
        userId="demo"
        isAdmin
        bind:value
        bind:valid
      />{/key}
  {/if}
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
