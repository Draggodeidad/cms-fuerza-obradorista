<script lang="ts">
  import { resolve } from '$app/paths';
  import { call, createApi } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import { authDemoText, authText } from '@fo/shared/ui-text/auth';
</script>

<h1>{authText.dashboard}</h1>

{#if import.meta.env.DEV}
  <div class="flex flex-wrap items-center gap-sm">
    <Button
      onclick={() => call(createApi(fetch).api.admin.posts.$get({ query: {} }))}
    >
      {authDemoText.demoAccess}
    </Button>
    <a
      class="inline-flex min-h-touch-target min-w-touch-target items-center"
      href={resolve('/admin/(session)/(panel)/cuenta')}
    >
      {authText.account}
    </a>
  </div>
{/if}
