<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { navigation } from '$lib/components/admin/shell/nav';
  import { callAuth, createAuth } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import * as Sheet from '$lib/components/ui/sheet';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import Navigation from '$lib/components/admin/shell/navigation.svelte';
  import { shellText as text } from '@fo/shared/ui-text/shell';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let { data, children } = $props();
  let open = $state(false);
  let loading = $state(false);
  let failure = $state('');
  const gated = $derived(data.step !== 'ok');
  const nestedLabel = $derived(
    page.url.pathname === '/admin/notas/nueva'
      ? text.newPost
      : /^\/admin\/notas\/[^/]+$/.test(page.url.pathname)
        ? text.editPost
        : /^\/admin\/galeria\/[^/]+$/.test(page.url.pathname)
          ? text.editAlbum
          : null,
  );
  async function signOut() {
    if (loading) return;
    loading = true;
    failure = '';
    const result = await callAuth((options) =>
      createAuth().signOut({ fetchOptions: options }),
    );
    if (result.ok) await goto(resolve('/admin/login'));
    else
      failure =
        result.error.kind === 'network' ? text.networkError : text.signOutError;
    loading = false;
  }
</script>

<svelte:head><title>{text.brand}</title></svelte:head>

<a
  href="#contenido"
  class="sr-only focus:not-sr-only focus:fixed focus:top-sm focus:left-sm focus:z-50 focus:bg-surface focus:p-md"
>
  {text.skip}
</a>
<div class="min-h-screen bg-surface-sunken md:flex">
  <aside
    class="hidden w-sidebar shrink-0 border-r border-rule bg-surface p-md md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto"
  >
    <p class="mb-lg text-ui-section">{text.brand}</p>
    <Navigation admin={data.user.role === 'admin'} {gated} />
  </aside>
  <div class="min-w-0 flex-1">
    <header
      class="flex min-h-touch-target items-center justify-between gap-md border-b border-rule bg-surface p-md"
    >
      <Sheet.Root bind:open>
        <Sheet.Trigger>
          {#snippet child({ props })}<Button
              variant="outline"
              class="md:hidden"
              {...props}
            >
              {text.menu}
            </Button>{/snippet}
        </Sheet.Trigger>
        <Sheet.Content side="bottom" class="max-h-screen overflow-y-auto p-lg">
          <Sheet.Header>
            <Sheet.Title>{text.navigation}</Sheet.Title>
          </Sheet.Header>
          <Navigation
            admin={data.user.role === 'admin'}
            {gated}
            onNavigate={() => (open = false)}
          />
        </Sheet.Content>
      </Sheet.Root>
      <Menu.Root>
        <Menu.Trigger>
          {#snippet child({ props })}<Button
              variant="outline"
              class="ml-auto"
              {...props}
            >
              {data.user.name}
            </Button>{/snippet}
        </Menu.Trigger>
        <Menu.Content align="end">
          <Menu.Item
            onSelect={() => goto(resolve('/admin/(session)/(panel)/cuenta'))}
          >
            {text.account}
          </Menu.Item>
          <Menu.Item disabled={loading} onSelect={signOut}>
            {loading ? text.signingOut : text.signOut}
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </header>
    {#if failure}<p
        role="alert"
        class="flex items-center gap-sm bg-error-soft p-md text-error"
      >
        <CircleAlert aria-hidden="true" />{failure}
      </p>{/if}
    {#if gated}<p class="bg-warning-soft p-md text-warning">
        {text.gate}
        <a
          class="inline-flex min-h-touch-target min-w-touch-target items-center underline"
          href={resolve('/admin/(session)/(panel)/cuenta')}
        >
          {text.account}
        </a>
      </p>{/if}
    {#if page.url.pathname !== '/admin'}
      <nav
        aria-label={text.breadcrumbs}
        class="flex flex-wrap items-center gap-sm px-md pt-md text-body-sm"
      >
        {#if gated}
          <span
            aria-disabled="true"
            class="inline-flex min-h-touch-target items-center text-muted"
          >
            {text.home}
          </span>
        {:else}
          <a
            href={resolve('/admin/(session)/(panel)/(gated)')}
            class="inline-flex min-h-touch-target min-w-touch-target items-center underline"
          >
            {text.home}
          </a>
        {/if}
        {#each navigation.filter((item) => resolve(item.route) !== '/admin' && (page.url.pathname === resolve(item.route) || page.url.pathname.startsWith(`${resolve(item.route)}/`))) as item (resolve(item.route))}
          <span aria-hidden="true">/</span>
          {#if nestedLabel}
            <a
              href={resolve(item.route)}
              class="inline-flex min-h-touch-target items-center underline"
            >
              {item.label}
            </a>
            <span aria-hidden="true">/</span><span aria-current="page">
              {nestedLabel}
            </span>
          {:else}
            <span aria-current="page">{item.label}</span>
          {/if}
        {/each}
      </nav>
    {/if}
    <main id="contenido" tabindex="-1" class="p-md md:p-lg">
      {@render children()}
    </main>
  </div>
</div>
