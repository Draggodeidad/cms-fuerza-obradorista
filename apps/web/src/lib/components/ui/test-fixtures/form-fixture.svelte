<script lang="ts">
  import { superForm } from 'sveltekit-superforms';
  import * as Form from '../form';
  import { Input } from '../input';
  const form = superForm({ name: '' }, { SPA: true });
  const { errors } = form;
  $errors.name = ['Escribe tu nombre'];
</script>

<Form.Field {form} name="name">
  <Form.Control>
    {#snippet children({ props })}
      <Form.Label>Nombre</Form.Label>
      <Input {...props} />
    {/snippet}
  </Form.Control>
  <Form.Description>Como aparece en tu identificación.</Form.Description>
  <Form.FieldErrors />
</Form.Field>
