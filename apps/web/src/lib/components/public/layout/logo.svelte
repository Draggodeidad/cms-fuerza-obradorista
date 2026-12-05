<script lang="ts">
  import { resolve } from '$app/paths';
  import { publicText as t } from '@fo/shared/ui-text/public';
</script>

<a
  href={resolve('/(public)')}
  aria-label={t.brand}
  class="flex min-h-touch-target min-w-0 flex-col justify-center leading-none"
>
  <span class="text-display-lg">{t.brandFirst}</span>
  <span class="font-bold tracking-wider text-primary">{t.brandSecond}</span>
</a>
