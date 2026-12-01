<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Button } from '$lib/components/ui/button';
  import Plus from '@lucide/svelte/icons/plus';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  let saving = $state(false);
  const variants = [
    { id: 'default', label: t.primary },
    { id: 'secondary', label: t.secondary },
    { id: 'outline', label: t.secondary },
    { id: 'ghost', label: t.ghost },
    { id: 'destructive', label: t.destructive },
    { id: 'link', label: t.linkUse },
  ] as const;
  const sizes = [
    'default',
    'xs',
    'sm',
    'lg',
    'icon',
    'icon-xs',
    'icon-sm',
    'icon-lg',
  ] as const;
</script>

<section class="border-b border-rule py-xl" id="buttons">
  <h2 class="text-ui-section">{t.buttons}</h2>
  <div class="mt-md grid gap-xs text-body-sm text-muted">
    <p>{t.primaryUse}</p>
    <p>{t.secondaryUse}</p>
    <p>{t.ghostUse}</p>
    <p>{t.destructiveUse}</p>
    <p>{t.linkUse}</p>
  </div>
  <h3 class="mt-lg text-label-md">{t.variants}</h3>
  <div class="mt-sm flex flex-wrap gap-sm">
    {#each variants as item (item.id)}<Button variant={item.id}>
        <Plus aria-hidden="true" />{item.label}
      </Button>{/each}<Button disabled>{t.disabled}</Button><Button
      aria-busy={saving}
      onclick={() => (saving = !saving)}
    >
      <LoaderCircle
        aria-hidden="true"
        class={saving ? '' : 'invisible'}
      />{t.primary}
    </Button><Button aria-busy="true" disabled>
      <LoaderCircle aria-hidden="true" />{t.busy}
    </Button><Button size="icon" class="shrink-0" aria-label={t.icon}>
      <Plus aria-hidden="true" />
    </Button>
  </div>
  <h3 class="mt-lg text-label-md">{t.sizes}</h3>
  <div class="mt-sm flex flex-wrap items-center gap-sm">
    {#each sizes as size (size)}<div class="grid justify-items-center gap-xs">
        <Button
          class="min-w-touch-target"
          {size}
          aria-label={size.startsWith('icon') ? `${t.icon} ${size}` : undefined}
        >
          {#if size.startsWith('icon')}<Plus
              aria-hidden="true"
            />{:else}{size}{/if}
        </Button><span class="text-label-sm">{size}</span>
      </div>{/each}
  </div>
  <div class="mt-lg flex flex-wrap gap-sm bg-ink p-md">
    {#each variants as item (item.id)}<Button
        variant={item.id}
        class={item.id === 'ghost' || item.id === 'link'
          ? 'focus-on-dark text-paper hover:bg-surface-sunken hover:text-ink'
          : 'focus-on-dark'}
      >
        {item.label}
      </Button>{/each}<Button class="focus-on-dark">{t.darkFocus}</Button>
  </div>
</section>
