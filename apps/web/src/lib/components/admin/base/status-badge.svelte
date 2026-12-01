<script lang="ts">
  import { Badge } from '$lib/components/ui/badge';
  import { devuiText as text } from '@fo/shared/ui-text/devui';
  let {
    status,
    gender = 'feminine',
  }: {
    status: 'draft' | 'published' | 'archived';
    gender?: 'feminine' | 'masculine';
  } = $props();
  const label = $derived(
    status === 'draft'
      ? text.draft
      : status === 'published'
        ? gender === 'feminine'
          ? text.publishedF
          : text.publishedM
        : gender === 'feminine'
          ? text.archivedF
          : text.archivedM,
  );
</script>

<Badge variant={status}>{label}</Badge>
