<script lang="ts">
  import Transitions from '$lib/components/admin/editorial/transitions.svelte';
  import Requirements from '$lib/components/admin/editorial/requirements.svelte';
  import SlugField from '$lib/components/admin/editorial/slug-field.svelte';
  import { editorialDemoText as t } from '@fo/shared/ui-text/editorial';
  let slug = $state('asamblea-comunitaria');
  let status = $state<'draft' | 'published' | 'archived'>('draft');
  let kind = $state<'post' | 'album'>('post');
  let error = $state(false);
  const missing = [
    { field: 'title' },
    { field: 'excerpt' },
    { field: 'categoryId' },
    { field: 'coverMediaId' },
    { field: 'cover.altText' },
    { field: 'contentJson.images.altText', mediaId: '1' },
    { field: 'photos' },
    { field: 'altText', mediaId: '2' },
  ] as const;
</script>

<section
  class="grid gap-md border-b border-rule py-xl"
  aria-labelledby="t14-title"
>
  <h3 id="t14-title" class="text-ui-section">{t.title}</h3>
  <div class="flex flex-wrap gap-md">
    <label>
      {t.type}
      <select bind:value={kind}>
        <option value="post">{t.post}</option><option value="album">
          {t.album}
        </option>
      </select>
    </label>
    <label>
      {t.state}
      <select bind:value={status}>
        <option value="draft">{t.draft}</option><option value="published">
          Publicado
        </option><option value="archived">{t.archived}</option>
      </select>
    </label>
    <label>
      <input type="checkbox" bind:checked={error} /> Error de dirección
    </label>
  </div>
  <Transitions
    {status}
    {kind}
    name={t.example}
    transition={async () => null}
    onreload={() => {}}
  />
  <Requirements missing={[...missing]} target={() => 't14-target'} />
  <input id="t14-target" aria-label={t.field} class="border border-rule" />
  <SlugField
    id="t14-slug"
    bind:value={slug}
    title={t.example}
    {kind}
    published={status === 'published'}
    error={error ? t.error : ''}
  />
</section>
