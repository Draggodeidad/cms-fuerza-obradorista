<script lang="ts">
  import PageHeader from '$lib/components/admin/shell/page-header.svelte';
  import { Button } from '$lib/components/ui/button';
  import { shellDemoText as text } from '@fo/shared/ui-text/shell';
</script>

<PageHeader title={text.title} description={text.description}>
  {#snippet actions()}<Button>{text.action}</Button>{/snippet}
</PageHeader>
