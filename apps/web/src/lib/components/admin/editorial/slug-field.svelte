<script lang="ts">
  // T19/T20/T22/T23: bind:value, title, kind, published y error (mensaje SLUG_TAKEN del servidor); id debe ser único.
  import { createPostSchema } from '@fo/shared/schemas/posts';
  import { createAlbumSchema } from '@fo/shared/schemas/albums';
  import { slugify } from '@fo/shared/slug';
  import { editorialText as t } from '@fo/shared/ui-text/editorial';
  import { Input } from '$lib/components/ui/input';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    id,
    value = $bindable(''),
    title,
    kind,
    published = false,
    error = '',
  }: {
    id: string;
    value?: string;
    title: string;
    kind: 'post' | 'album';
    published?: boolean;
    error?: string;
  } = $props();
  let invalid = $derived(
    value.length > 0 &&
      !(
        kind === 'post' ? createPostSchema : createAlbumSchema
      ).shape.slug.safeParse(value).success,
  );
  let message = $derived(error || (invalid ? t.slug.invalid : ''));
</script>

<div class="grid min-w-0 gap-sm">
  <label for={id} class="text-label-md">{t.slug[kind]}</label>
  <div class="flex min-w-0 flex-wrap items-center gap-sm">
    <div
      aria-invalid={!!message}
      class="slug-control flex min-w-0 basis-full items-center rounded-md border border-subtle aria-invalid:border-error bg-surface sm:flex-1"
    >
      <span class="pl-control-padding" aria-hidden="true">
        {kind === 'post' ? '/notas/' : '/galeria/'}
      </span>
      <Input
        {id}
        bind:value
        aria-invalid={!!message}
        aria-describedby={`${id}-help ${id}-error`}
        class="min-w-0 flex-1 border-0 bg-transparent outline-none"
      />
    </div>
    <Button
      variant="outline"
      onclick={() => (value = slugify(title).slice(0, 200).replace(/-+$/, ''))}
    >
      {t.slug.generate}
    </Button>
  </div>
  <p id={`${id}-help`} class="text-body-sm text-muted">
    {t.slug[kind === 'post' ? 'postHelp' : 'albumHelp']}
    {published && kind === 'album' ? t.slug.albumWarning : ''}
  </p>
  <p
    id={`${id}-error`}
    class="flex min-h-touch-target items-center gap-sm text-body-sm text-error"
    aria-live="polite"
  >
    {#if message}<CircleAlert aria-hidden="true" />{message}{/if}
  </p>
</div>

<style>
  .slug-control:focus-within {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  .slug-control :global(input:focus-visible) {
    outline: none;
  }
</style>
