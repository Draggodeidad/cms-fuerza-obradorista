<script lang="ts">
  import Transitions from '$lib/components/admin/editorial/transitions.svelte';
  import Requirements from '$lib/components/admin/editorial/requirements.svelte';
  import SlugField from '$lib/components/admin/editorial/slug-field.svelte';
  import Checkbox from '$lib/components/ui/checkbox/checkbox.svelte';
  import { Input } from '$lib/components/ui/input';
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
    <label class="flex min-h-touch-target items-center gap-sm">
      {t.type}
      <select
        class="min-h-touch-target rounded-md border border-rule px-sm"
        bind:value={kind}
      >
        <option value="post">{t.post}</option><option value="album">
          {t.album}
        </option>
      </select>
    </label>
    <label class="flex min-h-touch-target items-center gap-sm">
      {t.state}
      <select
        class="min-h-touch-target rounded-md border border-rule px-sm"
        bind:value={status}
      >
        <option value="draft">{t.draft}</option><option value="published">
          {t.published}
        </option><option value="archived">{t.archived}</option>
      </select>
    </label>
    <label class="flex min-h-touch-target items-center gap-sm">
      <Checkbox bind:checked={error} />
      {t.simulate}
    </label>
  </div>
  <Transitions
    {status}
    {kind}
    name={t.example}
    transition={async (action) => {
      const response = await fetch(`/api/demo/editorial/${action}`, {
        method: 'POST',
      });
      const result: {
        status?: typeof status;
        error?: { code: string; message: string };
      } = await response.json();
      if (result.status) status = result.status;
      return result.error ?? null;
    }}
    onreload={() => {}}
  />
  <Requirements missing={[...missing]} target={() => 't14-target'} />
  <Input id="t14-target" aria-label={t.field} />
  <SlugField
    id="t14-slug"
    bind:value={slug}
    title={t.example}
    {kind}
    published={status === 'published'}
    error={error ? t.error : ''}
  />
</section>
