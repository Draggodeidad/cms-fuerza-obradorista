<script lang="ts">
  import { passwordDemoText as t } from '@fo/shared/ui-text/password';
  import PasswordForm from '$lib/components/admin/password-form/password-form.svelte';
</script>

<section class="flex max-w-reading-max flex-col gap-lg py-xl">
  <h3 class="text-ui-section">{t.title}</h3>
  <p class="text-body-sm">{t.description}</p>
  <PasswordForm siteKey="1x00000000000000000000AA" onsuccess={() => {}} />
</section>
