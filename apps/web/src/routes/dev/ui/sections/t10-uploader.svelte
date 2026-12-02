<script lang="ts">
  import Uploader from '$lib/components/admin/media/uploader.svelte';
  import { uploadDemoText } from '@fo/shared/ui-text/upload';
</script>

<section class="flex flex-col gap-md py-xl">
  <h3 class="text-ui-section">{uploadDemoText.heading}</h3>
  <Uploader />
</section>
