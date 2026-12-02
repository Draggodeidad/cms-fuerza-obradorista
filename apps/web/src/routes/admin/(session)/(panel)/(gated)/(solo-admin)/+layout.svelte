<script lang="ts">
  import { shellText as text } from '@fo/shared/ui-text/shell';
  let { data, children } = $props();
</script>

{#if data.user.role === 'admin'}
  {@render children()}
{:else}
  <h1 class="text-ui-title">{text.noPermission}</h1>
  <p class="mt-sm text-body-md">{text.noPermissionDescription}</p>
{/if}
