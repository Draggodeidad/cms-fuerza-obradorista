<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { navigation } from './nav';
  import { shellText as text } from '@fo/shared/ui-text/shell';
  let {
    admin,
    gated,
    onNavigate = () => {},
  }: { admin: boolean; gated: boolean; onNavigate?: () => void } = $props();
</script>

<nav aria-label={text.navigation} class="flex flex-col gap-xs">
  {#each navigation.filter((item) => admin || !item.admin) as item (resolve(item.route))}
    {@const active =
      resolve(item.route) === '/admin'
        ? page.url.pathname === resolve(item.route)
        : page.url.pathname === resolve(item.route) ||
          page.url.pathname.startsWith(`${resolve(item.route)}/`)}
    {#if gated && item.label !== text.account}
      <span
        aria-disabled="true"
        class="flex min-h-touch-target items-center rounded-md px-sm text-muted"
      >
        {item.label}
      </span>
    {:else}
      <a
        href={resolve(item.route)}
        aria-current={active ? 'page' : undefined}
        onclick={onNavigate}
        class:active
        class="flex min-h-touch-target items-center rounded-md px-sm text-label-md hover:bg-surface-sunken"
      >
        {item.label}
      </a>
    {/if}
  {/each}
</nav>

<style>
  .active {
    background: var(--color-primary-soft);
    color: var(--color-primary-deep);
  }
</style>
