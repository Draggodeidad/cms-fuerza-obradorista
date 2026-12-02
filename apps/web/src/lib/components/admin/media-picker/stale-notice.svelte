<script lang="ts">
  /** T12/T20/T23/T24/T26: pass staleContent from a successful media PATCH,
   * isAdmin for the current role, and onclose to dismiss the notice. */
  import { resolve } from '$app/paths';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { mediaText as t } from '@fo/shared/ui-text/media';
  import { createApi, call } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    items,
    isAdmin,
    onclose,
    onsessionexpired,
  }: {
    items: StaleContent[];
    isAdmin: boolean;
    onclose: () => void;
    onsessionexpired: () => void;
  } = $props();
  let pending = $state(false);
  let error = $state('');
  let result = $state('');
  let posts = $derived(items.filter((item) => item.type === 'post_content'));
  let settings = $derived(items.filter((item) => item.type !== 'post_content'));
  async function updatePosts() {
    pending = true;
    error = '';
    let updated = 0;
    let skipped = 0;
    for (let i = 0; i < posts.length; i += 50) {
      const response = await call(
        createApi(fetch).api.admin.posts.rerender.$post({
          query: {},
          json: { ids: posts.slice(i, i + 50).map((post) => post.id) },
        }),
      );
      if (!response.ok) {
        if (response.error.kind === 'session-expired') onsessionexpired();
        error =
          response.error.kind === 'api'
            ? response.error.message
            : t.rerenderFailed;
        break;
      }
      updated += response.data.updated.length;
      skipped += response.data.skipped.length;
    }
    result = `${t.updated}: ${updated}. ${t.skipped}: ${skipped}.`;
    pending = false;
  }
  async function updateSettings() {
    pending = true;
    error = '';
    const response = await call(
      createApi(fetch).api.admin.settings.rerender.$post({
        query: {},
        json: {},
      }),
    );
    if (!response.ok) {
      if (response.error.kind === 'session-expired') onsessionexpired();
      error =
        response.error.kind === 'api'
          ? response.error.message
          : t.rerenderFailed;
    } else result = `${t.updated}: ${settings.length}.`;
    pending = false;
  }
</script>

{#if items.length}
  <aside
    class="flex min-w-0 flex-col gap-md rounded-md border border-rule bg-warning-soft p-md"
    aria-label={t.staleTitle}
  >
    <h3 class="text-ui-section">{t.staleTitle}</h3>
    <p>{t.staleHelp}</p>
    <ul class="list-inside list-disc">
      {#each items as item (item.type + item.id)}<li>
          <!-- Las rutas de destino se agregan en tareas posteriores. -->
          <!-- eslint-disable svelte/no-navigation-without-resolve -->
          <a
            class="inline-flex min-h-touch-target items-center break-words underline"
            href={resolve('/admin/(session)/(panel)/(gated)') +
              (item.type === 'post_content' ? `/notas/${item.id}` : '/sitio')}
          >
            {item.title}
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </li>{/each}
    </ul>
    {#if settings.length && !isAdmin}<p>{t.editorHelp}</p>{/if}
    {#if error}<p role="alert" class="flex gap-sm text-error">
        <CircleAlert aria-hidden="true" />{error}
      </p>{/if}
    <p role="status">{result}</p>
    <div class="flex flex-wrap gap-sm">
      {#if posts.length}<Button
          variant="outline"
          disabled={pending}
          onclick={updatePosts}
        >
          {t.updatePosts}
        </Button>{/if}{#if settings.length && isAdmin}<Button
          variant="outline"
          disabled={pending}
          onclick={updateSettings}
        >
          {t.updateSettings}
        </Button>{/if}<Button variant="ghost" onclick={onclose}>
        {t.close}
      </Button>
    </div>
  </aside>
{/if}
