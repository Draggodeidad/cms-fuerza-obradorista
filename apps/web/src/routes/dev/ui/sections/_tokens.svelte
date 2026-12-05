<script lang="ts">
  import { devuiText as t } from '@fo/shared/ui-text/devui';
  import { Button } from '$lib/components/ui/button';
  let moving = $state(false);
  const types = [
    { name: 'display-xl', cls: 'text-display-xl' },
    { name: 'display-lg', cls: 'text-display-lg' },
    { name: 'headline-xl', cls: 'text-headline-xl' },
    { name: 'headline-lg', cls: 'text-headline-lg' },
    { name: 'headline-md', cls: 'text-headline-md' },
    { name: 'headline-sm', cls: 'text-headline-sm' },
    { name: 'kicker', cls: 'text-kicker' },
    { name: 'ui-title', cls: 'text-ui-title' },
    { name: 'ui-section', cls: 'text-ui-section' },
    { name: 'body-lg', cls: 'text-body-lg' },
    { name: 'body-md', cls: 'text-body-md' },
    { name: 'body-sm', cls: 'text-body-sm' },
    { name: 'label-md', cls: 'text-label-md' },
    { name: 'label-sm', cls: 'text-label-sm' },
    { name: 'data', cls: 'text-data' },
  ];
  const geometry = [
    { name: 'xs', cls: 'w-xs' },
    { name: 'sm', cls: 'w-sm' },
    { name: 'md', cls: 'w-md' },
    { name: 'lg', cls: 'w-lg' },
    { name: 'xl', cls: 'w-xl' },
    { name: '2xl', cls: 'w-2xl' },
    { name: '3xl', cls: 'w-3xl' },
    { name: '4xl', cls: 'w-4xl' },
  ];
  const dimensions = [
    'gutter · 16px',
    'page-max · 1200px',
    'reading-max · 680px',
    'sidebar · 248px',
    'touch-target · 44px',
    'admin-max · 1080px',
    'form-max · 640px',
    'control-padding · 12px',
  ];
  const radii = [
    { name: 'none', cls: 'rounded-none' },
    { name: 'sm', cls: 'rounded-sm' },
    { name: 'md', cls: 'rounded-md' },
    { name: 'lg', cls: 'rounded-lg' },
    { name: 'full', cls: 'rounded-full' },
  ];
</script>

<section class="border-b border-rule py-xl" id="type">
  <h2 class="text-ui-section">{t.typography}</h2>
  <div class="mt-md grid gap-lg">
    {#each types as type (type.name)}<div
        class="min-w-0 border-b border-rule pb-sm"
      >
        <p class="text-label-sm text-muted">{type.name}</p>
        <p class="{type.cls} break-words">
          {type.name.startsWith('display')
            ? t.displaySample
            : type.name === 'kicker'
              ? t.kickerSample
              : t.sample}
        </p>
      </div>{/each}
  </div>
</section>
<section class="border-b border-rule py-xl" id="geometry">
  <h2 class="text-ui-section">{t.geometry}</h2>
  <div class="mt-md flex flex-wrap items-end gap-md">
    {#each geometry as item (item.name)}<div>
        <div class="{item.cls} h-md bg-primary"></div>
        <span class="text-label-sm">{item.name}</span>
      </div>{/each}
  </div>
  <p class="mt-md text-data">{dimensions.join(' · ')}</p>
  <div class="mt-lg flex flex-wrap gap-md">
    {#each radii as radius (radius.name)}<div>
        <div
          class="{radius.cls} size-2xl border border-rule-strong bg-surface-sunken"
        ></div>
        <span class="text-label-sm">{radius.name}</span>
      </div>{/each}
    <div>
      <div class="size-2xl rounded-lg bg-surface shadow-float"></div>
      <span class="text-label-sm">shadow-float</span>
    </div>
  </div>
</section>
<section class="border-b border-rule py-xl" id="motion">
  <h2 class="text-ui-section">{t.motion}</h2>
  <p class="mt-sm text-body-sm text-muted">{t.motionHelp}</p>
  <p class="mt-sm text-data">
    state-change · 120ms · ease-out<br />enter · 220ms · cubic-bezier(0.16, 1,
    0.3, 1)<br />exit · 150ms · ease-in<br />sheet · 280ms · cubic-bezier(0.32,
    0.72, 0, 1)
  </p>
  <Button class="mt-md" onclick={() => (moving = !moving)}>{t.animate}</Button>
  <div class="mt-md flex h-2xl items-center overflow-hidden">
    <div
      class:shifted={moving}
      class="motion-example size-xl rounded-md bg-primary"
    ></div>
  </div>
</section>

<style>
  .motion-example {
    transition: translate var(--duration-sheet) var(--ease-sheet);
  }
  .motion-example.shifted {
    translate: var(--spacing-4xl) 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .motion-example {
      transition: none;
    }
    .motion-example.shifted {
      translate: none;
    }
  }
</style>
