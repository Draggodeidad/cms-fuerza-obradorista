<script lang="ts">
  /** T12/T20/T23/T24/T26: pass staleContent from a successful media PATCH,
   * isAdmin for the current role, onupdated to remove only confirmed uses,
   * onsessionexpired for A-07, and onclose to hide without discarding uses. */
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
    onupdated,
  }: {
    items: StaleContent[];
    isAdmin: boolean;
    onclose: () => void;
    onsessionexpired: () => void;
    onupdated: (items: StaleContent[]) => void;
  } = $props();
  let pending = $state(false);
  let postsError = $state('');
  let settingsError = $state('');
  let postsResult = $state('');
  let settingsResult = $state('');
  let posts = $derived(items.filter((item) => item.type === 'post_content'));
  let settings = $derived(items.filter((item) => item.type !== 'post_content'));
  async function updatePosts() {
    pending = true;
    postsError = '';
    settingsError = '';
    postsResult = '';
    settingsResult = '';
    const requested = [...posts];
    let updated = 0;
    let skipped = 0;
    let processed = 0;
    for (let i = 0; i < requested.length; i += 50) {
      const batch = requested.slice(i, i + 50);
      const response = await call(
        createApi(fetch).api.admin.posts.rerender.$post({
          query: {},
          json: { ids: batch.map((post) => post.id) },
        }),
      );
      if (!response.ok) {
        if (response.error.kind === 'session-expired') onsessionexpired();
        postsError =
          response.error.kind === 'api'
            ? response.error.message
            : t.rerenderFailed;
        break;
      }
      updated += response.data.updated.length;
      skipped += response.data.skipped.length;
      processed += batch.length;
      const ids = new Set(response.data.updated.map((entry) => entry.id));
      onupdated(batch.filter((entry) => ids.has(entry.id)));
    }
    postsResult = `${t.updated}: ${updated}. ${t.skipped}: ${skipped}. ${t.unprocessed}: ${requested.length - processed}.`;
    pending = false;
  }
  async function updateSettings() {
    pending = true;
    postsError = '';
    settingsError = '';
    postsResult = '';
    settingsResult = '';
    const requested = [...settings];
    const response = await call(
      createApi(fetch).api.admin.settings.rerender.$post({
        query: {},
        json: {},
      }),
    );
    if (!response.ok) {
      if (response.error.kind === 'session-expired') onsessionexpired();
      settingsError =
        response.error.kind === 'api'
          ? response.error.message
          : t.rerenderFailed;
    } else {
      settingsResult = t.siteUpdated;
      onupdated(requested);
    }
    pending = false;
  }
</script>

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
  {#if postsError}<p role="alert" class="flex gap-sm text-error">
      <CircleAlert aria-hidden="true" />{postsError}
    </p>{/if}
  {#if postsResult}<p role="status">{postsResult}</p>{/if}
  {#if settingsError}<p role="alert" class="flex gap-sm text-error">
      <CircleAlert aria-hidden="true" />{settingsError}
    </p>{/if}
  {#if settingsResult}<p role="status">{settingsResult}</p>{/if}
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
