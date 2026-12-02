<script lang="ts">
  import LoginForm from '$lib/components/admin/login-form/login-form.svelte';
  import { Button } from '$lib/components/ui/button';
  import { loginDemoText } from '@fo/shared/ui-text/login';
  let open = $state(false);
</script>

<section class="flex flex-col gap-md py-xl">
  <h2 class="text-ui-section">{loginDemoText.title}</h2>
  {#if open}
    <LoginForm siteKey="1x00000000000000000000AA" />
  {:else}
    <Button variant="outline" onclick={() => (open = true)}>
      {loginDemoText.open}
    </Button>
  {/if}
</section>
