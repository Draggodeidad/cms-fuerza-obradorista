<script lang="ts">
  import { onMount } from 'svelte';
  import { compressImage } from '$lib/components/admin/media/compress';
  onMount(() => {
    Object.assign(window, { t10CompressImage: compressImage });
  });
  import Uploader from '$lib/components/admin/media/uploader.svelte';
  import type { MediaItem } from '@fo/shared/dto';
  let single = $state(false);
  const report = (kind: string, data: unknown) =>
    window.dispatchEvent(
      new CustomEvent('t10-result', { detail: { kind, data } }),
    );
  onMount(() => {
    single = new URLSearchParams(window.location.search).has('single');
  });
  import { uploadDemoText } from '@fo/shared/ui-text/upload';
</script>

<section class="flex flex-col gap-md py-xl">
  <h3 class="text-ui-section">{uploadDemoText.heading}</h3>
  <Uploader
    multiple={!single}
    onuploaded={(item: MediaItem) => {
      report('uploaded', item);
      if (new URLSearchParams(window.location.search).has('throw-callback'))
        throw new Error('callback de prueba');
    }}
    onbatchend={(result) => report('batch', result)}
    onsessionexpired={(error) => report('session', error)}
  />
</section>
