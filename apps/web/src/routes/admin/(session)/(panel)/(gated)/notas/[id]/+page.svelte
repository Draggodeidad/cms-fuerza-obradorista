<script lang="ts">
  import { page } from '$app/state';
  import PostEditor from '$lib/components/admin/post-editor/post-editor.svelte';
</script>

<PostEditor id={page.params.id} />
