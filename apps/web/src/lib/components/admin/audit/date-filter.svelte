<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  let {
    label,
    value,
    error,
    set,
  }: {
    label: string;
    value: string;
    error: string | undefined;
    set: (value: string) => void;
  } = $props();
  const id = $props.id();
</script>

<label class="grid gap-xs text-label-sm">
  {label}<Input
    type="date"
    {value}
    aria-invalid={!!error}
    aria-describedby={error ? id : undefined}
    onchange={(event) => set(event.currentTarget.value)}
  />{#if error}<span {id} class="text-error">{error}</span>{/if}
</label>
