<script lang="ts">
  import { page } from '$app/state';
  import { untrack } from 'svelte';
  import {
    createUserSchema,
    resetUserPasswordSchema,
    usersQuerySchema,
    type UserItem,
  } from '@fo/shared/schemas/users';
  import { usersText as t } from '@fo/shared/ui-text/users';
  import {
    call,
    createApi,
    errorsText,
    fieldErrors,
    type ApiFailure,
  } from '$lib/api-client';
  import { normalizePagination } from '$lib/components/admin/data-table/pagination';
  import DataTable from '$lib/components/admin/data-table/data-table.svelte';
  import PageHeader from '$lib/components/admin/base/page-header.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import { toast } from '$lib/components/admin/toaster';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Badge } from '$lib/components/ui/badge';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Menu from '$lib/components/ui/dropdown-menu';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';

  let rows = $state<UserItem[]>([]),
    total = $state(0),
    loading = $state(true),
    forbidden = $state(false);
  let forbiddenId = $state<string | null>(null);
  let error = $state<{ message: string; requestId?: string } | null>(null),
    formRequestId = $state<string | null>(null);
  let mutationError = $state<{ message: string; requestId?: string } | null>(
    null,
  );
  let reload = $state(0),
    sequence = 0,
    formSequence = 0;
  let params = $derived(page.url.searchParams.toString());
  let selected = $state<UserItem | null>(null),
    action = $state<'role' | 'ban' | 'unban' | null>(null);
  let formOpen = $state(false),
    mode = $state<'create' | 'reset'>('create'),
    saved = $state(false),
    busy = $state(false);
  let name = $state(''),
    email = $state(''),
    role = $state<'admin' | 'editor'>('editor'),
    password = $state('');
  let fields = $state<Record<string, string>>({}),
    formError = $state('');
  let targetRole: 'admin' | 'editor' = $derived(
    selected?.role === 'admin' ? 'editor' : 'admin',
  );
  let targetRoleLabel = $derived(targetRole === 'admin' ? t.admin : t.editor);
  const fetcher =
    (setId: (value: string | null) => void): typeof fetch =>
    async (input, init) => {
      const response = await fetch(input, init);
      setId(response.headers.get('x-request-id'));
      return response;
    };
  function failureMessage(failure: ApiFailure) {
    if (failure.kind === 'api') {
      if (failure.code === 'SELF_ACTION_FORBIDDEN') return t.self;
      if (failure.code === 'LAST_ADMIN') return t.lastAdmin;
      if (failure.code === 'NOT_FOUND') return t.notFound;
      if (failure.code === 'FORBIDDEN') return t.forbidden;
      return failure.message;
    }
    if (failure.kind === 'session-expired') {
      window.location.assign('/admin/login?redirectTo=%2Fadmin%2Fusuarios');
      return errorsText.sessionExpired;
    }
    if (failure.kind === 'network') return errorsText.network;
    if (failure.kind === 'rate-limited') return errorsText.rateLimited;
    return errorsText.unexpected;
  }
  async function load(queryString: string) {
    const current = ++sequence,
      search = new URLSearchParams(queryString),
      pagination = normalizePagination(search);
    const query = Object.fromEntries(
      ['q', 'role', 'banned'].flatMap((key) =>
        search.get(key) ? [[key, search.get(key)!]] : [],
      ),
    );
    const parsed = usersQuerySchema.safeParse({ ...query, ...pagination });
    loading = true;
    error = null;
    forbidden = false;
    forbiddenId = null;
    let requestId: string | null = null;
    if (!parsed.success) {
      error = { message: t.validation };
      loading = false;
      return;
    }
    const result = await call(
      createApi(
        fetcher((id) => {
          requestId = id;
        }),
      ).api.admin.users.$get({
        query: {
          ...query,
          page: String(pagination.page),
          pageSize: String(pagination.pageSize),
        },
      }),
    );
    if (current !== sequence) return;
    if (result.ok) {
      rows = result.data.items;
      total = result.data.total;
    } else if (
      result.error.kind === 'api' &&
      result.error.code === 'FORBIDDEN'
    ) {
      forbidden = true;
      forbiddenId = requestId;
    } else
      error = {
        message: failureMessage(result.error),
        ...(requestId ? { requestId } : {}),
      };
    loading = false;
  }
  $effect(() => {
    void params;
    void reload;
    untrack(() => void load(params));
  });
  $effect(() => {
    if (!formOpen) {
      password = '';
      name = '';
      email = '';
      role = 'editor';
      saved = false;
      fields = {};
      formError = '';
      formRequestId = null;
    }
  });
  function openForm(next: 'create' | 'reset', row?: UserItem) {
    formSequence++;
    selected = row ?? null;
    mode = next;
    formOpen = true;
  }
  function generate() {
    const alphabet =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const limit = 256 - (256 % alphabet.length);
    let result = '';
    while (result.length < 24) {
      for (const byte of crypto.getRandomValues(new Uint8Array(24))) {
        if (byte < limit && result.length < 24)
          result += alphabet[byte % alphabet.length];
      }
    }
    password = result;
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      toast.success(t.copied);
    } catch {
      formError = errorsText.unexpected;
    }
  }
  async function submit() {
    if (busy) return;
    const operation = ++formSequence;
    const submittedMode = mode,
      submittedRow = selected,
      submittedPassword = password;
    fields = {};
    formError = '';
    formRequestId = null;
    const parsed =
      mode === 'create'
        ? createUserSchema.safeParse({ name, email, role, password })
        : resetUserPasswordSchema.safeParse({ password });
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        fields[String(issue.path[0])] = issue.message;
      return;
    }
    busy = true;
    let responseId: string | null = null;
    const api = createApi(
      fetcher((id) => {
        responseId = id;
      }),
    ).api.admin.users;
    const result =
      submittedMode === 'create'
        ? await call(
            api.$post({
              query: {},
              json: { name, email, role, password: submittedPassword },
            }),
          )
        : await call(
            api[':id'].password.$post({
              param: { id: submittedRow!.id },
              query: {},
              json: { password: submittedPassword },
            }),
          );
    if (operation !== formSequence || !formOpen) return;
    busy = false;
    formRequestId = responseId;
    if (result.ok) {
      password = submittedPassword;
      saved = true;
      toast.success(submittedMode === 'create' ? t.created : t.resetToast);
      reload++;
    } else {
      const failure = result.error;
      if (failure.kind === 'api' && failure.code === 'CONFLICT')
        fields.email = t.conflict;
      else if (failure.kind === 'api' && failure.code === 'VALIDATION_ERROR') {
        fields = fieldErrors(failure.details, failure.message);
        if (!Object.keys(fields).length) formError = t.validation;
      } else {
        formError = failureMessage(failure);
        if (failure.kind === 'api' && failure.code === 'NOT_FOUND') reload++;
      }
    }
  }
  async function mutate() {
    if (!selected || !action) return;
    let requestId: string | null = null;
    const api = createApi(
        fetcher((value) => {
          requestId = value;
        }),
      ).api.admin.users[':id'],
      id = selected.id,
      currentAction = action;
    mutationError = null;
    const result =
      currentAction === 'role'
        ? await call(
            api.role.$put({
              param: { id },
              query: {},
              json: { role: targetRole },
            }),
          )
        : currentAction === 'ban'
          ? await call(api.ban.$post({ param: { id }, query: {}, json: {} }))
          : await call(api.unban.$post({ param: { id }, query: {}, json: {} }));
    if (result.ok) {
      toast.success(
        currentAction === 'role'
          ? t.roleUpdated
          : currentAction === 'ban'
            ? t.bannedToast
            : t.unbannedToast,
      );
      reload++;
    } else {
      mutationError = {
        message: failureMessage(result.error),
        ...(requestId ? { requestId } : {}),
      };
      if (result.error.kind === 'api' && result.error.code === 'NOT_FOUND')
        reload++;
    }
    action = null;
  }
</script>

{#snippet headerActions()}{#if !forbidden}<Button
      onclick={() => openForm('create')}
    >
      {t.newAccount}
    </Button>{/if}{/snippet}
{#snippet person(row: UserItem)}<span class="font-semibold break-words">
    {row.name}
  </span>{/snippet}
{#snippet mail(row: UserItem)}<span class="break-all">
    {row.email}
  </span>{/snippet}
{#snippet roleCell(row: UserItem)}{row.role === 'admin'
    ? t.admin
    : t.editor}{/snippet}
{#snippet badges(row: UserItem)}<div class="flex flex-wrap gap-xs">
    {#if row.banned}<Badge variant="secondary">{t.blocked}</Badge>{/if}<Badge
      variant="secondary"
    >
      {row.twoFactorEnabled
        ? t.twoFactor
        : row.role === 'admin'
          ? t.mustTwoFactor
          : t.noTwoFactor}
    </Badge>{#if row.mustChangePassword}<Badge variant="secondary">
        {t.temporary}
      </Badge>{/if}
  </div>{/snippet}
{#snippet actions(row: UserItem)}{#if row.id !== page.data.user.id}<Menu.Item
      onclick={() => {
        selected = row;
        action = 'role';
      }}
    >
      {t.changeRole}
    </Menu.Item>{#if row.banned}<Menu.Item
        onclick={() => {
          selected = row;
          action = 'unban';
        }}
      >
        {t.unban}
      </Menu.Item>{:else}<Menu.Item
        onclick={() => {
          selected = row;
          action = 'ban';
        }}
      >
        {t.ban}
      </Menu.Item>{/if}<Menu.Item onclick={() => openForm('reset', row)}>
      {t.reset}
    </Menu.Item>{:else}<div class="px-sm py-sm text-body-sm text-muted">
      {t.ownAccount}
    </div>{/if}{/snippet}
<div class="grid gap-lg">
  <PageHeader
    title={t.title}
    description={t.description}
    actions={headerActions}
  />
  {#if mutationError}<p role="alert" class="flex gap-sm text-error">
      <CircleAlert
        aria-hidden="true"
      />{mutationError.message}{#if mutationError.requestId}
        ({t.requestId}: {mutationError.requestId}){/if}
    </p>{/if}
  {#if forbidden}<div role="alert">
      <p>{t.forbidden}</p>
      {#if forbiddenId}<p class="text-body-sm">
          {t.requestId}: {forbiddenId}
        </p>{/if}
    </div>{:else}<section aria-label={t.title}>
      <DataTable
        {rows}
        {total}
        columns={[
          { label: t.name, cell: person },
          { label: t.email, cell: mail },
          { label: t.role, cell: roleCell },
          { label: t.status, cell: badges },
        ]}
        rowTitle={(row) => row.name}
        rowKey={(row) => row.id}
        {actions}
        search={{ param: 'q', label: t.search }}
        filters={[
          {
            key: 'role',
            label: t.role,
            options: [
              { value: '', label: t.all },
              { value: 'admin', label: t.admin },
              { value: 'editor', label: t.editor },
            ],
          },
          {
            key: 'banned',
            label: t.banned,
            options: [
              { value: '', label: t.all },
              { value: 'true', label: t.blocked },
              { value: 'false', label: t.active },
            ],
          },
        ]}
        {loading}
        {error}
        retry={() => reload++}
        emptyText={t.empty}
        filteredEmptyText={t.filteredEmpty}
      />
    </section>{/if}
</div>
<ConfirmDialog
  fullscreen
  bind:open={
    () => action === 'role',
    (value) => {
      if (!value) action = null;
    }
  }
  title={t.roleQuestion(selected?.name ?? '', targetRoleLabel)}
  description={targetRole === 'admin' && !selected?.twoFactorEnabled
    ? t.roleWarning
    : t.roleDescription}
  confirmLabel={t.changeRole}
  onconfirm={mutate}
/>
<ConfirmDialog
  fullscreen
  bind:open={
    () => action === 'unban',
    (value) => {
      if (!value) action = null;
    }
  }
  title={t.unbanTitle(selected?.name ?? '')}
  description={t.unbanDescription}
  confirmLabel={t.unban}
  onconfirm={mutate}
/>
<DestructiveDialog
  fullscreen
  bind:open={
    () => action === 'ban',
    (value) => {
      if (!value) action = null;
    }
  }
  title={t.banTitle(selected?.name ?? '')}
  description={t.banDescription}
  name={selected?.name ?? ''}
  confirmLabel={t.ban}
  onconfirm={mutate}
/>
<Dialog.Root
  bind:open={
    () => formOpen,
    (value) => {
      if (!busy) {
        formOpen = value;
        if (!value) formSequence++;
      }
    }
  }
>
  <Dialog.Content
    fullscreen
    showCloseButton={!busy}
    onEscapeKeydown={(event) => {
      if (busy) event.preventDefault();
    }}
    onInteractOutside={(event) => {
      if (busy) event.preventDefault();
    }}
  >
    <Dialog.Header>
      <Dialog.Title>
        {mode === 'create' ? t.newAccount : t.resetTitle(selected?.name ?? '')}
      </Dialog.Title><Dialog.Description>{t.passwordHelp}</Dialog.Description>
    </Dialog.Header>
    {#if saved}<p>{t.savedPassword}</p>
      <div class="break-all font-mono">{password}</div>
      <Button variant="outline" onclick={copy}>{t.copy}</Button><Dialog.Close
        class={buttonVariants({ variant: 'outline' })}
      >
        {t.close}
      </Dialog.Close>
    {:else}<form
        class="grid gap-md"
        onsubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <fieldset disabled={busy} class="grid gap-md">
          {#if mode === 'create'}<label class="grid gap-xs">
              {t.name}<Input
                bind:value={name}
                aria-invalid={!!fields.name}
                aria-describedby={fields.name ? 'name-error' : undefined}
              />{#if fields.name}<span
                  id="name-error"
                  class="flex gap-xs text-error"
                >
                  <CircleAlert
                    aria-hidden="true"
                    class="size-md shrink-0"
                  />{fields.name}
                </span>{/if}
            </label><label class="grid gap-xs">
              {t.email}<Input
                type="email"
                bind:value={email}
                aria-invalid={!!fields.email}
                aria-describedby={fields.email ? 'email-error' : undefined}
              />{#if fields.email}<span
                  id="email-error"
                  class="flex gap-xs text-error"
                >
                  <CircleAlert
                    aria-hidden="true"
                    class="size-md shrink-0"
                  />{fields.email}
                </span>{/if}
            </label><label class="grid gap-xs">
              {t.role}<select
                bind:value={role}
                class="min-h-touch-target rounded-md border border-rule bg-surface px-sm"
              >
                <option value="editor">{t.editor}</option><option value="admin">
                  {t.admin}
                </option>
              </select><span class="text-body-sm text-muted">{t.roleHelp}</span>
            </label>{/if}
          <label class="grid gap-xs">
            {t.password}<Input
              bind:value={password}
              aria-invalid={!!fields.password}
              aria-describedby="password-help"
            />{#if fields.password}<span
                id="password-help"
                class="flex gap-xs text-error"
              >
                <CircleAlert
                  aria-hidden="true"
                  class="size-md shrink-0"
                />{fields.password}
              </span>{:else}<span
                id="password-help"
                class="text-body-sm text-muted"
              >
                {t.passwordHelp}
              </span>{/if}
          </label>
          <div class="flex flex-wrap gap-sm">
            <Button type="button" variant="outline" onclick={generate}>
              {t.generate}
            </Button><Button
              type="button"
              variant="outline"
              disabled={!password}
              onclick={copy}
            >
              {t.copy}
            </Button>
          </div>
        </fieldset>
        {#if formRequestId && !formError}<p class="text-body-sm text-muted">
            {t.requestId}: {formRequestId}
          </p>{/if}
        {#if formError}<p role="alert" class="flex gap-sm text-error">
            <CircleAlert aria-hidden="true" />{formError}{#if formRequestId}
              ({t.requestId}: {formRequestId}){/if}
          </p>{/if}<Button type="submit" disabled={busy}>
          {mode === 'create' ? t.create : t.reset}
        </Button>
      </form>{/if}
  </Dialog.Content>
</Dialog.Root>
