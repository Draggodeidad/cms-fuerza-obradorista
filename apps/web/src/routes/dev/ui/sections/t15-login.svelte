<script lang="ts">
  import LoginForm from '$lib/components/admin/login-form/login-form.svelte';
  import { loginDemoText } from '@fo/shared/ui-text/login';
</script>

<section class="flex flex-col gap-md py-xl">
  <h2 class="text-ui-section">{loginDemoText.title}</h2>
  <LoginForm siteKey="1x00000000000000000000AA" />
</section>
