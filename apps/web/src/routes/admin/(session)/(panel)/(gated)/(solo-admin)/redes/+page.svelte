<script lang="ts">
  import { tick } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { socialPlatforms, type SocialPlatform } from '@fo/shared/enums';
  import {
    createSocialLinkSchema,
    updateSocialLinkSchema,
    type SocialLinkItem,
    type UpdateSocialLinkInput,
  } from '@fo/shared/schemas/social';
  import { socialText as t } from '@fo/shared/ui-text/social';
  import {
    call,
    createApi,
    errorsText,
    fieldErrors,
    type ApiFailure,
  } from '$lib/api-client';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import LoadingSkeleton from '$lib/components/admin/base/loading-skeleton.svelte';
  import Reorder from '$lib/components/admin/reorder/reorder.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import { toast } from '$lib/components/admin/toaster';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Switch } from '$lib/components/ui/switch';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Globe from '@lucide/svelte/icons/globe';
  import MoreHorizontal from '@lucide/svelte/icons/more-horizontal';

  let items = $state<SocialLinkItem[]>([]),
    total = $state(0),
    loading = $state(true),
    forbidden = $state(false);
  let error = $state(''),
    requestId = $state<string | null>(null);
  const busyIds = new SvelteSet<string>();
  let loadSequence = 0;
  let formOpen = $state(false),
    deleting = $state(false),
    selected = $state<SocialLinkItem | null>(null),
    busy = $state(false);
  let platform = $state<SocialPlatform>('facebook'),
    url = $state(''),
    label = $state(''),
    handle = $state(''),
    visible = $state(true);
  let fields = $state<Record<string, string>>({}),
    formError = $state(''),
    formId = $state<string | null>(null);
  const name = (item: SocialLinkItem) =>
    item.label || t.platforms[item.platform];
  const fetcher =
    (set: (id: string | null) => void): typeof fetch =>
    async (input, init) => {
      const response = await fetch(input, init);
      set(response.headers.get('x-request-id'));
      return response;
    };
  function message(failure: ApiFailure) {
    if (failure.kind === 'api') {
      if (failure.code === 'FORBIDDEN') {
        forbidden = true;
        return t.forbidden;
      }
      if (failure.code === 'NOT_FOUND') return t.notFound;
      return failure.message;
    }
    if (failure.kind === 'session-expired') {
      window.location.assign('/admin/login?redirectTo=%2Fadmin%2Fredes');
      return errorsText.sessionExpired;
    }
    if (failure.kind === 'network') return errorsText.network;
    if (failure.kind === 'rate-limited') return errorsText.rateLimited;
    return errorsText.unexpected;
  }
  function withId(text: string, id: string | null) {
    return id ? `${text} (${t.requestId}: ${id})` : text;
  }
  async function load(preserveError = false) {
    const sequence = ++loadSequence;
    loading = true;
    if (!preserveError) error = '';
    forbidden = false;
    let id: string | null = null;
    const result = await call(
      createApi(fetcher((value) => (id = value))).api.admin[
        'social-links'
      ].$get({ query: { pageSize: '50' } }),
    );
    if (sequence !== loadSequence) return;
    if (result.ok) {
      items = result.data.items;
      total = result.data.total;
    } else {
      error = message(result.error);
      requestId = id;
    }
    loading = false;
  }
  $effect(() => {
    void load();
  });
  function openForm(item: SocialLinkItem | null) {
    selected = item;
    platform = item?.platform ?? 'facebook';
    url = item?.url ?? '';
    label = item?.label ?? '';
    handle = item?.handle ?? '';
    visible = item?.visible ?? true;
    fields = {};
    formError = '';
    formId = null;
    formOpen = true;
  }
  async function focusError() {
    await tick();
    document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }
  async function submit() {
    if (busy) return;
    fields = {};
    formError = '';
    formId = null;
    const input = {
      platform,
      url,
      label: label.trim() || null,
      handle: handle.trim() || null,
      visible,
    };
    const changes: UpdateSocialLinkInput = {};
    if (selected) {
      if (input.platform !== selected.platform)
        changes.platform = input.platform;
      if (input.url !== selected.url) changes.url = input.url;
      if (input.label !== selected.label) changes.label = input.label;
      if (input.handle !== selected.handle) changes.handle = input.handle;
      if (input.visible !== selected.visible) changes.visible = input.visible;
    }
    const parsed = selected
      ? updateSocialLinkSchema.safeParse(changes)
      : createSocialLinkSchema.safeParse(input);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path.length) fields[String(issue.path[0])] = issue.message;
        else formError = issue.message;
      }
      await focusError();
      return;
    }
    busy = true;
    let id: string | null = null;
    const api = createApi(fetcher((value) => (id = value))).api.admin[
      'social-links'
    ];
    const result = selected
      ? await call(
          api[':id'].$patch({
            param: { id: selected.id },
            query: {},
            json: changes,
          }),
        )
      : await call(api.$post({ query: {}, json: input }));
    busy = false;
    if (result.ok) {
      toast.success(selected ? t.updated : t.created);
      formOpen = false;
      await load();
    } else if (
      result.error.kind === 'api' &&
      result.error.code === 'VALIDATION_ERROR'
    ) {
      fields = fieldErrors(result.error.details, result.error.message);
      formId = id;
      if (!Object.keys(fields).length) formError = result.error.message;
      await focusError();
    } else {
      formError = message(result.error);
      formId = id;
      if (result.error.kind === 'api' && result.error.code === 'NOT_FOUND')
        void load(true);
    }
  }
  async function toggle(item: SocialLinkItem, checked: boolean) {
    if (busyIds.has(item.id)) return;
    busyIds.add(item.id);
    error = '';
    let id: string | null = null;
    const result = await call(
      createApi(fetcher((value) => (id = value))).api.admin['social-links'][
        ':id'
      ].$patch({
        param: { id: item.id },
        query: {},
        json: { visible: checked },
      }),
    );
    if (result.ok) {
      const current = items.find((row) => row.id === item.id);
      if (current && current.updatedAt === item.updatedAt) {
        loadSequence++;
        loading = false;
        items = items.map((row) =>
          row.id === item.id
            ? {
                ...row,
                visible: result.data.visible,
                updatedAt: result.data.updatedAt,
              }
            : row,
        );
      }
      toast.success(checked ? t.shown : t.hidden);
    } else {
      error = message(result.error);
      requestId = id;
      if (result.error.kind === 'api' && result.error.code === 'NOT_FOUND')
        void load(true);
    }
    busyIds.delete(item.id);
  }
  async function remove() {
    if (!selected) return;
    let id: string | null = null;
    const result = await call(
      createApi(fetcher((value) => (id = value))).api.admin['social-links'][
        ':id'
      ].$delete({ param: { id: selected.id }, query: {} }),
    );
    if (result.ok) {
      toast.success(t.deleted);
      await load();
    } else {
      error = message(result.error);
      requestId = id;
      if (result.error.kind === 'api' && result.error.code === 'NOT_FOUND')
        void load(true);
    }
  }
  async function saveOrder(ids: string[]) {
    let id: string | null = null;
    const result = await call(
      createApi(fetcher((value) => (id = value))).api.admin[
        'social-links'
      ].order.$put({ query: {}, json: { ids } }),
    );
    if (result.ok) {
      const byId = new Map(items.map((item) => [item.id, item]));
      items = result.data.ids.flatMap((key) => {
        const item = byId.get(key);
        return item ? [item] : [];
      });
      toast.success(t.ordered);
    } else {
      error =
        result.error.kind === 'api' && result.error.code === 'VALIDATION_ERROR'
          ? t.orderError
          : message(result.error);
      requestId = id;
      if (
        result.error.kind === 'api' &&
        (result.error.code === 'VALIDATION_ERROR' ||
          result.error.code === 'NOT_FOUND')
      )
        void load(true);
      throw new Error(error);
    }
  }
</script>

{#snippet addAction()}{#if !forbidden}<Button onclick={() => openForm(null)}>
      {t.add}
    </Button>{/if}{/snippet}
<div class="grid gap-lg">
  <PageHeader title={t.title} description={t.description} actions={addAction} />
  {#if forbidden}<p role="alert">{withId(t.forbidden, requestId)}</p>
  {:else}<section aria-label={t.title} class="grid gap-md min-w-0">
      {#if loading}<div class="rounded-md bg-surface p-md">
          <LoadingSkeleton label={t.loading} />
        </div>
      {:else if items.length === 0}{#if !error}<p>{t.empty}</p>{/if}
      {:else}
        {#if total > 50}<p
            role="status"
            class="rounded-md border border-rule p-md"
          >
            {t.tooMany}
          </p>{/if}
        <Reorder {items} label={name} save={saveOrder} disabled={total > 50}>
          {#snippet children(item)}
            <div class="flex min-w-0 flex-wrap items-center gap-sm">
              <Globe aria-hidden="true" class="shrink-0" />
              <div class="min-w-0 flex-1">
                <p class="font-semibold break-words">{name(item)}</p>
                {#if item.handle}<p class="break-all text-body-sm text-muted">
                    {item.handle}
                  </p>{/if}
                <p class="truncate text-body-sm text-muted" title={item.url}>
                  {item.url}
                </p>
              </div>
              <div
                class="flex w-full items-center justify-end gap-sm sm:w-auto"
              >
                <span>{t.visible}</span><Switch
                  bind:checked={
                    () => item.visible, (value) => void toggle(item, value)
                  }
                  disabled={busyIds.has(item.id)}
                  aria-label={t.visibleName(name(item))}
                />
                <Menu.Root>
                  <Menu.Trigger
                    aria-label={t.actions(name(item))}
                    class="inline-flex min-h-touch-target min-w-touch-target items-center justify-center rounded-md"
                  >
                    <MoreHorizontal aria-hidden="true" />
                  </Menu.Trigger><Menu.Content>
                    <Menu.Item onclick={() => openForm(item)}>
                      {t.edit}
                    </Menu.Item><Menu.Item
                      onclick={() => {
                        selected = item;
                        deleting = true;
                      }}
                    >
                      {t.delete}
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Root>
              </div>
            </div>
          {/snippet}
        </Reorder>
      {/if}
      {#if error}<ErrorNotice
          message={withId(error, requestId)}
          onRetry={() => void load()}
        />{/if}
    </section>{/if}
</div>
<DestructiveDialog
  fullscreen
  bind:open={deleting}
  title={t.deleteTitle(selected ? name(selected) : '')}
  description={t.deleteDescription}
  name={selected ? name(selected) : ''}
  confirmLabel={t.delete}
  onconfirm={remove}
/>
<Dialog.Root bind:open={formOpen}>
  <Dialog.Content fullscreen>
    <Dialog.Header>
      <Dialog.Title>
        {selected ? t.editTitle : t.add}
      </Dialog.Title><Dialog.Description>
        {t.formDescription}
      </Dialog.Description>
    </Dialog.Header>
    <form
      class="grid gap-md"
      novalidate
      onsubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <fieldset disabled={busy} class="grid gap-md">
        <label class="grid gap-xs">
          {t.platform}<span class="flex items-center gap-sm">
            <Globe aria-hidden="true" /><select
              bind:value={platform}
              aria-invalid={!!fields.platform}
              aria-describedby={fields.platform ? 'platform-error' : undefined}
              class="min-h-touch-target min-w-0 flex-1 rounded-md border border-rule bg-surface px-sm"
            >
              {#each socialPlatforms as option (option)}<option value={option}>
                  {t.platforms[option]}
                </option>{/each}
            </select>
          </span>{#if fields.platform}<span
              id="platform-error"
              class="flex gap-xs text-error"
            >
              <CircleAlert
                aria-hidden="true"
                class="size-md shrink-0"
              />{fields.platform}
            </span>{/if}
        </label>
        <label class="grid gap-xs">
          {t.url}<Input
            type="url"
            bind:value={url}
            aria-invalid={!!fields.url}
            aria-describedby={fields.url ? 'url-error' : undefined}
          />{#if fields.url}<span id="url-error" class="flex gap-xs text-error">
              <CircleAlert
                aria-hidden="true"
                class="size-md shrink-0"
              />{fields.url}
            </span>{/if}
        </label>
        <label class="grid gap-xs">
          {t.label}<Input
            bind:value={label}
            aria-invalid={!!fields.label}
            aria-describedby="label-help"
          /><span
            id="label-help"
            class={fields.label
              ? 'flex gap-xs text-error'
              : 'text-body-sm text-muted'}
          >
            {#if fields.label}<CircleAlert
                aria-hidden="true"
                class="size-md shrink-0"
              />{/if}{fields.label || t.labelHelp}
          </span>
        </label>
        <label class="grid gap-xs">
          {t.handle}<Input
            bind:value={handle}
            aria-invalid={!!fields.handle}
            aria-describedby="handle-help"
          /><span
            id="handle-help"
            class={fields.handle
              ? 'flex gap-xs text-error'
              : 'text-body-sm text-muted'}
          >
            {#if fields.handle}<CircleAlert
                aria-hidden="true"
                class="size-md shrink-0"
              />{/if}{fields.handle || t.handleHelp}
          </span>
        </label>
        <div class="flex items-center gap-sm">
          <span id="form-visible">{t.visible}</span><Switch
            bind:checked={visible}
            aria-labelledby="form-visible"
          />
        </div>
      </fieldset>
      {#if formError}<p role="alert" class="flex gap-xs text-error">
          <CircleAlert aria-hidden="true" class="size-md shrink-0" />{withId(
            formError,
            formId,
          )}
        </p>{:else if formId}<p class="text-body-sm text-muted">
          {t.requestId}: {formId}
        </p>{/if}
      <Dialog.Footer>
        <Button
          type="button"
          variant="outline"
          onclick={() => (formOpen = false)}
          disabled={busy}
        >
          {t.cancel}
        </Button><Button type="submit" disabled={busy}>
          {busy ? t.saving : t.save}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
