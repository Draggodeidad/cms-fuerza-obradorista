<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  import Tokens from './_tokens.svelte';
  import Buttons from './_buttons.svelte';
  import Fields from './_fields.svelte';
  import Controls from './_controls.svelte';
  import Dialogs from './_dialogs.svelte';
  import States from './_states.svelte';
  import StatusBadge from '$lib/components/admin/base/status-badge.svelte';
  // Cada tarea agrega sections/tNN-<slug>.svelte y recibe el ancla #tNN.
  const sections = Object.entries(
    import.meta.glob('./t*.svelte', { eager: true }),
  ).sort(([a], [b]) => a.localeCompare(b));
  const colors = [
    { name: 'primary', class: 'bg-primary' },
    { name: 'on-primary', class: 'bg-on-primary' },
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
    { name: 'overlay', class: 'bg-overlay' },
  ];
</script>

<svelte:head><title>{t.title}</title></svelte:head>
<main class="mx-auto max-w-admin-max bg-surface px-gutter py-2xl text-ink">
  <PageHeader title={t.title} description={t.intro} />
  <nav aria-label={t.navigation} class="flex flex-wrap gap-sm py-md">
    {#each [{ id: 'colors', label: t.tokens }, { id: 'type', label: t.typography }, { id: 'geometry', label: t.geometry }, { id: 'motion', label: t.motion }, { id: 'buttons', label: t.buttons }, { id: 'fields', label: t.fields }, { id: 'badges', label: t.badges }, { id: 'controls', label: t.controls }, { id: 'dialogs', label: t.dialogs }, { id: 'states', label: t.states }, { id: 't04', label: t.sections }] as item (item.id)}
      <a
        href={`#${item.id}`}
        class="inline-flex min-h-touch-target items-center px-sm text-label-md text-primary underline"
      >
        {item.label}
      </a>
    {/each}
  </nav>
  <section
    class="border-b border-rule py-xl"
    aria-labelledby="colors-title"
    id="colors"
  >
    <h2 id="colors-title" class="text-ui-section">{t.tokens}</h2>
    <p class="mt-sm text-body-sm text-muted">{t.colorUse}</p>
    <div class="mt-md flex flex-wrap gap-md">
      {#each colors as color (color.name)}<div class="w-4xl">
          <div class="h-2xl rounded-md border border-rule {color.class}"></div>
          <span class="text-label-sm">{color.name}</span>
        </div>{/each}
    </div>
  </section>
  <Tokens />
  <Buttons />
  <Fields />
  <section class="border-b border-rule py-xl" id="badges">
    <h2 class="text-ui-section">{t.badges}</h2>
    <div class="mt-md flex flex-wrap gap-sm">
      <StatusBadge status="draft" /><StatusBadge
        status="published"
      /><StatusBadge status="published" gender="masculine" /><StatusBadge
        status="archived"
      /><StatusBadge status="archived" gender="masculine" />
    </div>
  </section>
  <Controls />
  <Dialogs />
  <States />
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
