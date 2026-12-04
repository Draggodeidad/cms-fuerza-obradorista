<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  import { Textarea } from '$lib/components/ui/textarea';
  let {
    id,
    label,
    value = $bindable(''),
    error,
    help,
    type = 'text',
    multiline = false,
  }: {
    id: string;
    label: string;
    value?: string;
    error?: string | undefined;
    help?: string;
    type?: string;
    multiline?: boolean;
  } = $props();
</script>

<div class="grid gap-sm">
  <label for={id} class="text-label-md">{label}</label>
  {#if help}<p id={id + '-help'} class="text-body-sm text-muted">{help}</p>{/if}
  {#if multiline}<Textarea
      {id}
      bind:value
      aria-invalid={!!error}
      aria-describedby={error ? id + '-error' : help ? id + '-help' : undefined}
    />{:else}<Input
      {id}
      {type}
      bind:value
      aria-invalid={!!error}
      aria-describedby={error ? id + '-error' : help ? id + '-help' : undefined}
    />{/if}
  {#if error}<p id={id + '-error'} role="alert" class="text-error text-body-sm">
      {error}
    </p>{/if}
</div>
