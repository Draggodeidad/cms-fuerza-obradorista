<script lang="ts">
  import * as Dialog from '../dialog';
  import { Button } from '../button';
  let open = $state(false);
</script>

<button>Fuera</button>
<Dialog.Root bind:open>
  <Dialog.Trigger>Mostrar diálogo</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Title>Confirmar</Dialog.Title>
    <Dialog.Description>Revisa los datos.</Dialog.Description>
    <Button>Continuar</Button>
  </Dialog.Content>
</Dialog.Root>
