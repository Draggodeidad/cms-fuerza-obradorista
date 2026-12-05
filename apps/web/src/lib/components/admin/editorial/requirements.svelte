<script lang="ts">
  // T19/T20/T22/T23: missing proviene del servidor; targets resuelve cada field/mediaId al id enfocable del consumidor.
  import { editorialText as t } from '@fo/shared/ui-text/editorial';
  import { tick } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  type Field = keyof typeof t.fields;
  let {
    missing,
    target,
  }: {
    missing: { field: Field; mediaId?: string }[];
    target: (item: { field: Field; mediaId?: string }) => string;
  } = $props();
  let heading = $state<HTMLHeadingElement>();
  let visible = false;
  $effect(() => {
    if (missing.length && !visible) void tick().then(() => heading?.focus());
    visible = missing.length > 0;
  });
  function focusTarget(event: MouseEvent, id: string) {
    const element = document.getElementById(id);
    if (element) {
      event.preventDefault();
      element.focus();
      element.scrollIntoView({ block: 'center' });
    }
  }
</script>

{#if missing.length}
  <section
    role="status"
    class="grid gap-sm rounded-md border border-warning bg-warning-soft p-md"
  >
    <h3
      bind:this={heading}
      tabindex="-1"
      class="flex items-center gap-sm text-label-md"
    >
      <CircleAlert aria-hidden="true" />{t.requirements}
    </h3>
    <ul>
      {#each missing as item, index (`${item.field}-${item.mediaId ?? index}`)}<li>
          <a
            class="inline-flex min-h-touch-target items-center text-primary underline"
            href={`#${target(item)}`}
            onclick={(event) => focusTarget(event, target(item))}
          >
            {t.fields[item.field]}
          </a>
        </li>{/each}
    </ul>
  </section>
{/if}
