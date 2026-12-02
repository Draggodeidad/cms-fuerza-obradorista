<script lang="ts">
  import { onMount } from 'svelte';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import { Button } from '$lib/components/ui/button';
  import { mediaDemoText as t } from '@fo/shared/ui-text/media';
  import type { MediaItem } from '@fo/shared/dto';
  let isAdmin = $state(true);
  let roleReady = $state(false);
  let excluded = $state<string[]>([]);
  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    isAdmin = !params.has('t11-editor');
    excluded = params.has('t11-exclude') ? ['segunda'] : [];
    roleReady = true;
  });
  let stale = $state<StaleContent[]>([]);
  let showNotice = $state(true);
  let open = $state(false);
  let multiple = $state(false);
  let selected = $state<MediaItem[]>([]);
</script>

<section
  class="flex flex-col gap-md py-xl"
  data-role-ready={roleReady}
  data-role={isAdmin ? 'admin' : 'editor'}
>
  <h3 class="text-ui-section">{t.heading}</h3>
  <div class="flex flex-wrap gap-sm">
    <Button
      onclick={() => {
        multiple = false;
        showNotice = true;
        open = true;
      }}
    >
      {t.single}
    </Button><Button
      variant="outline"
      onclick={() => {
        multiple = true;
        showNotice = true;
        open = true;
      }}
    >
      {t.multiple}
    </Button>
  </div>
  <p>{t.result}: {selected.map((item) => item.originalName).join(', ')}</p>
  <MediaPicker
    bind:open
    bind:stale
    {multiple}
    exclude={excluded}
    requireAlt={!multiple}
    userId="demo"
    {isAdmin}
    onselect={(items) => (selected = items)}
  />
  {#if !open && stale.length && showNotice}<StaleNotice
      items={stale}
      {isAdmin}
      onclose={() => (showNotice = false)}
      onupdated={(done) => {
        const keys = new Set(done.map((entry) => `${entry.type}:${entry.id}`));
        stale = stale.filter((entry) => !keys.has(`${entry.type}:${entry.id}`));
      }}
      onsessionexpired={() => {}}
    />{/if}
</section>
