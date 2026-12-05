<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Input } from '$lib/components/ui/input';
  import * as Field from '$lib/components/ui/field';
  let confirmation = $state('');
  let alertOpen = $state(false);
  $effect(() => {
    if (!alertOpen) confirmation = '';
  });
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as AlertDialog from '$lib/components/ui/alert-dialog';
  import * as Sheet from '$lib/components/ui/sheet';
</script>

<section id="dialogs" class="border-b border-rule py-xl">
  <h2 class="text-ui-section">{t.dialogs}</h2>
  <div class="mt-md flex flex-wrap gap-sm">
    <Dialog.Root>
      <Dialog.Trigger>
        {#snippet child({ props })}<Button {...props}>
            {t.openDialog}
          </Button>{/snippet}
      </Dialog.Trigger><Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>{t.dialogTitle}</Dialog.Title><Dialog.Description>
            {t.dialogDescription}
          </Dialog.Description>
        </Dialog.Header>
        <p>{t.help}</p>
        <Dialog.Footer>
          <Dialog.Close>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                {t.cancel}
              </Button>{/snippet}
          </Dialog.Close><Dialog.Close>
            {#snippet child({ props })}<Button {...props}>
                {t.continue}
              </Button>{/snippet}
          </Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
    <AlertDialog.Root bind:open={alertOpen}>
      <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="destructive" {...props}>
            {t.openAlert}
          </Button>{/snippet}
      </AlertDialog.Trigger><AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>
            {t.alertTitle}
          </AlertDialog.Title><AlertDialog.Description>
            {t.alertDescription}
          </AlertDialog.Description>
        </AlertDialog.Header>
        <Field.Field>
          <Field.Label for="confirm-name">
            {t.confirmName}: {t.value}
          </Field.Label><Input id="confirm-name" bind:value={confirmation} />
        </Field.Field>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>
            {t.cancel}
          </AlertDialog.Cancel><AlertDialog.Action
            variant="destructive"
            disabled={confirmation !== t.value}
          >
            {t.destructive}
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
    <Sheet.Root>
      <Sheet.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
            {t.openSheet}
          </Button>{/snippet}
      </Sheet.Trigger><Sheet.Content side="bottom">
        <Sheet.Header>
          <Sheet.Title>{t.sheetTitle}</Sheet.Title><Sheet.Description>
            {t.sheetDescription}
          </Sheet.Description>
        </Sheet.Header>
        <Sheet.Body>{t.help}</Sheet.Body>
        <Sheet.Footer>
          <Sheet.Close>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                {t.cancel}
              </Button>{/snippet}
          </Sheet.Close><Sheet.Close>
            {#snippet child({ props })}<Button {...props}>
                {t.continue}
              </Button>{/snippet}
          </Sheet.Close>
        </Sheet.Footer>
      </Sheet.Content>
    </Sheet.Root>
    <Dialog.Root>
      <Dialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
            {t.openLong}
          </Button>{/snippet}
      </Dialog.Trigger><Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>{t.longTitle}</Dialog.Title><Dialog.Description>
            {t.longDescription}
          </Dialog.Description>
        </Dialog.Header>
        <div class="max-h-4xl overflow-y-auto">
          {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}<p
              class="mb-md"
            >
              {t.rowLong}
            </p>{/each}
        </div>
        <Dialog.Footer>
          <Dialog.Close>
            {#snippet child({ props })}<Button {...props}>
                {t.close}
              </Button>{/snippet}
          </Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  </div>
</section>
