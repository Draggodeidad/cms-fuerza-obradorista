<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Skeleton } from '$lib/components/ui/skeleton';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Sheet from '$lib/components/ui/sheet';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  // Cada tarea agrega sections/tNN-<slug>.svelte y recibe el ancla #tNN.
  const sections = Object.entries(
    import.meta.glob('./t*.svelte', { eager: true }),
  ).sort(([a], [b]) => a.localeCompare(b));
  const colors = [
    { name: 'primary', class: 'bg-primary' },
    { name: 'primary-deep', class: 'bg-primary-deep' },
    { name: 'primary-soft', class: 'bg-primary-soft' },
    { name: 'ink', class: 'bg-ink' },
    { name: 'paper', class: 'bg-paper' },
    { name: 'surface', class: 'bg-surface' },
    { name: 'surface-sunken', class: 'bg-surface-sunken' },
    { name: 'muted', class: 'bg-muted' },
    { name: 'subtle', class: 'bg-subtle' },
    { name: 'rule', class: 'bg-rule' },
    { name: 'rule-strong', class: 'bg-rule-strong' },
    { name: 'accent-green', class: 'bg-accent-green' },
    { name: 'success', class: 'bg-success' },
    { name: 'success-soft', class: 'bg-success-soft' },
    { name: 'warning', class: 'bg-warning' },
    { name: 'warning-soft', class: 'bg-warning-soft' },
    { name: 'error', class: 'bg-error' },
    { name: 'error-soft', class: 'bg-error-soft' },
    { name: 'focus', class: 'bg-focus' },
  ];
</script>

<svelte:head><title>{t.title}</title></svelte:head>
<main class="mx-auto max-w-page-max bg-surface px-gutter py-2xl text-ink">
  <header class="border-b border-rule pb-lg">
    <h1 class="text-ui-title">{t.title}</h1>
    <p class="mt-sm text-body-md text-muted">{t.intro}</p>
  </header>
  <section class="border-b border-rule py-xl" aria-labelledby="colors">
    <h2 id="colors" class="text-ui-section">{t.tokens}</h2>
    <div class="mt-md flex flex-wrap gap-md">
      {#each colors as color (color.name)}<div class="w-4xl">
          <div class="h-2xl rounded-md border border-rule {color.class}"></div>
          <span class="text-label-sm">{color.name}</span>
        </div>{/each}
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="type">
    <h2 id="type" class="text-ui-section">{t.typography}</h2>
    <div class="mt-md grid gap-md">
      <p class="text-headline-lg">{t.sample}</p>
      <p class="text-ui-title">{t.sample}</p>
      <p class="text-body-md">{t.sampleBody}</p>
      <p class="text-label-md">{t.sampleBody}</p>
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="buttons">
    <h2 id="buttons" class="text-ui-section">{t.buttons}</h2>
    <div class="mt-md flex flex-wrap gap-sm">
      <Button>{t.primary}</Button><Button variant="outline">
        {t.secondary}
      </Button><Button variant="ghost">{t.ghost}</Button><Button
        variant="destructive"
      >
        {t.destructive}
      </Button><Button disabled>{t.disabled}</Button>
    </div>
    <div class="mt-md bg-ink p-md">
      <Button variant="default">{t.darkFocus}</Button>
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="fields">
    <h2 id="fields" class="text-ui-section">{t.fields}</h2>
    <div class="mt-md grid max-w-form-max gap-lg">
      <div>
        <label class="text-label-md" for="title">{t.field}</label><Input
          id="title"
          placeholder={t.placeholder}
          aria-describedby="help"
        />
        <p id="help" class="mt-xs text-body-sm text-muted">{t.help}</p>
      </div>
      <div>
        <label class="text-label-md" for="invalid">{t.invalid}</label><Input
          id="invalid"
          aria-invalid="true"
          aria-describedby="field-error"
        />
        <p id="field-error" class="mt-xs text-body-sm text-error">{t.error}</p>
      </div>
      <div>
        <label class="text-label-md" for="readonly">{t.readonly}</label><Input
          id="readonly"
          value={t.value}
          readonly
        />
      </div>
      <div>
        <label class="text-label-md" for="disabled">{t.disabled}</label><Input
          id="disabled"
          disabled
        />
      </div>
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="badges">
    <h2 id="badges" class="text-ui-section">{t.badges}</h2>
    <div class="mt-md flex flex-wrap gap-sm">
      <StatusBadge status="draft" /><StatusBadge
        status="published"
      /><StatusBadge status="published" gender="masculine" /><StatusBadge
        status="archived"
      /><StatusBadge status="archived" gender="masculine" />
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="dialogs">
    <h2 id="dialogs" class="text-ui-section">{t.dialogs}</h2>
    <div class="mt-md flex flex-wrap gap-sm">
      <Dialog.Root>
        <Dialog.Trigger>
          {#snippet child({ props })}<Button {...props}>
              {t.openDialog}
            </Button>{/snippet}
        </Dialog.Trigger><Dialog.Content>
          <Dialog.Title>{t.dialogTitle}</Dialog.Title><Dialog.Description>
            {t.dialogDescription}
          </Dialog.Description><Dialog.Close>
            {#snippet child({ props })}<Button {...props}>
                {t.continue}
              </Button>{/snippet}
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Root><Sheet.Root>
        <Sheet.Trigger>
          {#snippet child({ props })}<Button variant="outline" {...props}>
              {t.openSheet}
            </Button>{/snippet}
        </Sheet.Trigger><Sheet.Content side="bottom">
          <Sheet.Header>
            <Sheet.Title>{t.sheetTitle}</Sheet.Title><Sheet.Description>
              {t.sheetDescription}
            </Sheet.Description>
          </Sheet.Header><Sheet.Footer>
            <Sheet.Close>
              {#snippet child({ props })}<Button variant="outline" {...props}>
                  {t.close}
                </Button>{/snippet}
            </Sheet.Close>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet.Root>
    </div>
  </section>
  <section class="border-b border-rule py-xl" aria-labelledby="states">
    <h2 id="states" class="text-ui-section">{t.states}</h2>
    <div class="mt-md grid gap-lg">
      <div>
        <h3 class="text-label-md">{t.table}</h3>
        <table class="mt-sm w-full text-left text-body-sm">
          <thead>
            <tr><th class="border-b border-rule p-sm">{t.column}</th></tr>
          </thead><tbody><tr><td class="p-md">{t.empty}</td></tr></tbody>
        </table>
      </div>
      <div class="rounded-md border border-rule p-lg">
        <p class="text-label-md">{t.empty}</p>
        <p class="mt-xs text-body-sm text-muted">{t.emptyHelp}</p>
        <Button class="mt-md">{t.create}</Button>
      </div>
      <div role="status" aria-label={t.loading} class="grid gap-sm">
        <Skeleton class="h-lg w-full" /><Skeleton class="h-lg w-3/4" />
      </div>
      <div
        role="alert"
        class="flex flex-wrap items-center gap-sm rounded-md border border-error bg-error-soft p-md text-error"
      >
        <CircleAlert aria-hidden="true" /><span>{t.loadError}</span><Button
          variant="outline"
        >
          {t.retry}
        </Button>
      </div>
    </div>
  </section>
  <section class="py-xl">
    <h2 class="text-ui-section">{t.sections}</h2>
    <p class="mt-sm text-body-sm text-muted">{t.sectionsHelp}</p>
    {#each sections as [path, component] (path)}
      {@const Section = (component as { default: import('svelte').Component })
        .default}
      <div id={path.match(/\/t\d+/)?.[0].slice(1)}><Section /></div>
    {/each}
  </section>
</main>
