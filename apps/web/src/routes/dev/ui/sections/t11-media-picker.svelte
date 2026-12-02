<script lang="ts">
  import { onMount } from 'svelte';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import { Button } from '$lib/components/ui/button';
  import { mediaDemoText as t } from '@fo/shared/ui-text/media';
  import type { MediaItem } from '@fo/shared/dto';
  let isAdmin = $state(true);
  let excluded = $state<string[]>([]);
  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    isAdmin = !params.has('t11-editor');
    excluded = params.has('t11-exclude') ? ['segunda'] : [];
  });
  let open = $state(false);
  let multiple = $state(false);
  let selected = $state<MediaItem[]>([]);
</script>

<section class="flex flex-col gap-md py-xl">
  <h3 class="text-ui-section">{t.heading}</h3>
  <div class="flex flex-wrap gap-sm">
    <Button
      onclick={() => {
        multiple = false;
        open = true;
      }}
    >
      {t.single}
    </Button><Button
      variant="outline"
      onclick={() => {
        multiple = true;
        open = true;
      }}
    >
      {t.multiple}
    </Button>
  </div>
  <p>{t.result}: {selected.map((item) => item.originalName).join(', ')}</p>
  <MediaPicker
    bind:open
    {multiple}
    exclude={excluded}
    requireAlt={!multiple}
    userId="demo"
    {isAdmin}
    onselect={(items) => (selected = items)}
  />
</section>
