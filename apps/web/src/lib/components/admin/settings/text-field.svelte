<script lang="ts">
  import type { SuperForm } from 'sveltekit-superforms';
  import * as Form from '$lib/components/ui/form';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { Input } from '$lib/components/ui/input';
  import { Textarea } from '$lib/components/ui/textarea';
  let {
    form,
    name,
    id,
    label,
    value = $bindable(''),
    error,
    help,
    type = 'text',
    multiline = false,
  }: {
    form: SuperForm<Record<string, unknown>>;
    name: string;
    id: string;
    label: string;
    value?: string;
    error?: string | undefined;
    help?: string;
    type?: string;
    multiline?: boolean;
  } = $props();
</script>

<Form.Field {form} {name}>
  <Form.Control>
    {#snippet children({ props })}
      <div class="grid gap-sm">
        <label for={id} class="text-label-md">{label}</label>
        {#if help}<p id={id + '-help'} class="text-body-sm text-muted">
            {help}
          </p>{/if}
        {#if multiline}<Textarea
            {...props}
            {id}
            bind:value
            aria-invalid={!!error}
            aria-describedby={error
              ? id + '-error'
              : help
                ? id + '-help'
                : undefined}
          />
        {:else}<Input
            {...props}
            {id}
            {type}
            bind:value
            aria-invalid={!!error}
            aria-describedby={error
              ? id + '-error'
              : help
                ? id + '-help'
                : undefined}
          />{/if}
        {#if error}<p
            id={id + '-error'}
            role="alert"
            class="flex items-start gap-sm text-error text-body-sm"
          >
            <CircleAlert aria-hidden="true" class="shrink-0" />{error}
          </p>{/if}
      </div>
    {/snippet}
  </Form.Control>
</Form.Field>
