<script lang="ts">
  import { invalidateAll, goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { tick, untrack, onDestroy } from 'svelte';
  import { callAuth, createAuth, type ApiFailure } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { Progress } from '$lib/components/ui/progress';
  import Turnstile from '$lib/components/admin/turnstile/turnstile.svelte';
  import Enrollment from '$lib/components/admin/two-factor/enrollment.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { toast } from '$lib/components/admin/toaster';
  import { accountText as t } from '@fo/shared/ui-text/account';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let { data } = $props();
  const forced = untrack(
    () => data.user.role === 'admin' && !data.user.twoFactorEnabled,
  );
  let enrolling = $state(forced),
    disableOpen = $state(false),
    confirmOpen = $state(false),
    verified = $state(false);
  let current = $state(''),
    next = $state(''),
    confirm = $state(''),
    token = $state(''),
    revoke = $state(true),
    disablePassword = $state(''),
    error = $state(''),
    disableError = $state(''),
    sessionError = $state(''),
    busy = $state(false),
    attempted = $state(false),
    disableWait = $state(0);
  let disableTimer: ReturnType<typeof setInterval> | undefined;
  onDestroy(() => {
    if (disableTimer) clearInterval(disableTimer);
  });
  let widget: Turnstile;
  let currentError = $derived(attempted && !current ? t.required : '');
  let nextError = $derived(
    attempted && next.length < 12
      ? t.short
      : attempted && next.length > 128
        ? t.long
        : '',
  );
  let confirmError = $derived(attempted && confirm !== next ? t.mismatch : '');
  function failure(e: ApiFailure) {
    if (e.kind === 'session-expired') {
      window.location.assign('/admin/login?redirectTo=%2Fadmin%2Fcuenta');
      return '';
    }
    if (
      (e.kind === 'gate' || e.kind === 'auth') &&
      e.code === 'TWO_FACTOR_REQUIRED'
    )
      return t.requiredAdmin;
    if (e.kind === 'auth' && e.code === 'INVALID_PASSWORD')
      return t.invalidPassword;
    if (e.kind === 'auth' && e.code === 'PASSWORD_TOO_SHORT') return t.short;
    if (e.kind === 'auth' && e.code === 'PASSWORD_TOO_LONG') return t.long;
    return e.kind === 'network' ? t.network : t.generic;
  }
  async function changePassword(event: SubmitEvent) {
    event.preventDefault();
    attempted = true;
    error = '';
    if (!current || next.length < 12 || next.length > 128 || confirm !== next) {
      await tick();
      document
        .querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }
    if (!token) {
      error = t.captcha;
      return;
    }
    busy = true;
    const result = await callAuth((o) =>
      createAuth().changePassword({
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: revoke,
        fetchOptions: { ...o, headers: { 'x-captcha-response': token } },
      }),
    );
    widget.reset();
    busy = false;
    if (!result.ok) {
      error = failure(result.error);
      return;
    }
    current = next = confirm = '';
    attempted = false;
    toast.success(t.updated);
    await invalidateAll();
  }
  async function disable() {
    disableError = '';
    busy = true;
    const result = await callAuth((o) =>
      createAuth().twoFactor.disable({
        password: disablePassword,
        fetchOptions: o,
      }),
    );
    busy = false;
    disablePassword = '';
    if (!result.ok) {
      if (result.error.kind === 'rate-limited') {
        disableWait = result.error.retryAfterSeconds;
        if (disableTimer) clearInterval(disableTimer);
        disableTimer = setInterval(() => {
          if (--disableWait <= 0) clearInterval(disableTimer);
        }, 1000);
        return;
      }
      disableError = failure(result.error);
      if (
        result.error.kind === 'auth' &&
        result.error.code === 'INVALID_PASSWORD'
      ) {
        await tick();
        document.getElementById('disable-password')?.focus();
      }
      return;
    }
    disableOpen = false;
    verified = false;
    toast.success(t.disabledToast);
    await invalidateAll();
  }
  async function closeOthers() {
    sessionError = '';
    const result = await callAuth((o) =>
      createAuth().revokeOtherSessions({ fetchOptions: o }),
    );
    if (result.ok) toast.success(t.closed);
    else sessionError = failure(result.error);
  }
  async function signOut() {
    sessionError = '';
    const result = await callAuth((o) =>
      createAuth().signOut({ fetchOptions: o }),
    );
    if (result.ok) await goto(resolve('/admin/login'));
    else sessionError = failure(result.error);
  }
</script>

<svelte:head><title>{t.title}</title></svelte:head>
<div class="flex max-w-reading-max flex-col gap-xl">
  <h1 class="text-ui-title">{t.title}</h1>
  {#snippet security()}
    <section class="space-y-md border-b border-rule pb-xl">
      <h2 class="text-ui-section">{t.security}</h2>
      <p>{data.user.twoFactorEnabled || verified ? t.enabled : t.disabled}</p>
      {#if enrolling}<Enrollment
          {forced}
          oncancel={() => {
            enrolling = false;
            verified = false;
          }}
          onverified={() => (verified = true)}
          oncomplete={() => (enrolling = false)}
        />{:else if !data.user.twoFactorEnabled}<Button
          onclick={() => (enrolling = true)}
        >
          {t.activate}
        </Button>{:else if data.user.role === 'editor'}<Button
          variant="outline"
          onclick={() => {
            disableError = '';
            disableOpen = true;
          }}
        >
          {t.deactivate}
        </Button>{/if}
    </section>
  {/snippet}
  {#if forced}{@render security()}{/if}
  <section class="space-y-md border-b border-rule pb-xl">
    <h2 class="text-ui-section">{t.details}</h2>
    <dl class="space-y-sm">
      <div>
        <dt class="text-label-md">{t.name}</dt>
        <dd class="break-words">{data.user.name}</dd>
      </div>
      <div>
        <dt class="text-label-md">{t.email}</dt>
        <dd class="break-words">{data.user.email}</dd>
      </div>
      <div>
        <dt class="text-label-md">{t.role}</dt>
        <dd>{data.user.role === 'admin' ? t.admin : t.editor}</dd>
      </div>
      <div>
        <dt class="text-label-md">{t.security}</dt>
        <dd>
          {data.user.twoFactorEnabled || verified ? t.enabled : t.disabled}
        </dd>
      </div>
    </dl>
  </section>
  <section class="space-y-md border-b border-rule pb-xl">
    <h2 class="text-ui-section">{t.passwordTitle}</h2>
    <form onsubmit={changePassword} novalidate class="space-y-md">
      <div>
        <label for="current" class="text-label-md">{t.password}</label><Input
          id="current"
          type="password"
          autocomplete="current-password"
          bind:value={current}
          aria-invalid={!!currentError}
          aria-describedby="current-error"
        />
        <p id="current-error" class="text-error">
          {#if currentError}<CircleAlert
              class="inline size-4"
              aria-hidden="true"
            />
            {currentError}{/if}
        </p>
      </div>
      <div>
        <label for="next" class="text-label-md">{t.next}</label><Input
          id="next"
          type="password"
          autocomplete="new-password"
          bind:value={next}
          aria-invalid={!!nextError}
          aria-describedby="next-hint next-error"
        />
        <p id="next-hint" class="text-body-sm text-muted">{t.hint}</p>
        <Progress
          max={12}
          value={Math.min(next.length, 12)}
          aria-label={t.hint}
        />
        <p id="next-error" class="text-error">
          {#if nextError}<CircleAlert
              class="inline size-4"
              aria-hidden="true"
            />
            {nextError}{/if}
        </p>
      </div>
      <div>
        <label for="confirm" class="text-label-md">{t.confirm}</label><Input
          id="confirm"
          type="password"
          autocomplete="new-password"
          bind:value={confirm}
          aria-invalid={!!confirmError}
          aria-describedby="confirm-error"
        />
        <p id="confirm-error" class="text-error">
          {#if confirmError}<CircleAlert
              class="inline size-4"
              aria-hidden="true"
            />
            {confirmError}{/if}
        </p>
      </div>
      <label class="flex min-h-touch-target items-center gap-sm">
        <input type="checkbox" bind:checked={revoke} />{t.revoke}
      </label><Turnstile
        siteKey={data.turnstileSiteKey}
        bind:token
        bind:this={widget}
      />{#if error}<p role="alert" class="text-error">
          <CircleAlert class="inline size-4" aria-hidden="true" />
          {error}
        </p>{/if}<Button type="submit" disabled={busy}>{t.update}</Button>
    </form>
  </section>
  {#if !forced}{@render security()}{/if}
  <section class="space-y-md">
    <h2 class="text-ui-section">{t.sessions}</h2>
    {#if sessionError}<p role="alert" class="text-error">
        <CircleAlert class="inline size-4" aria-hidden="true" />
        {sessionError}
      </p>{/if}
    <div class="flex flex-wrap gap-sm">
      <Button variant="outline" onclick={() => (confirmOpen = true)}>
        {t.closeOthers}
      </Button><Button variant="outline" onclick={signOut}>{t.logout}</Button>
    </div>
  </section>
</div>
<ConfirmDialog
  bind:open={confirmOpen}
  title={t.closeOthers}
  description={t.closeDescription}
  confirmLabel={t.closeOthers}
  onconfirm={closeOthers}
/>
<Dialog.Root bind:open={disableOpen}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{t.disableTitle}</Dialog.Title><Dialog.Description>
        {t.disableDescription}
      </Dialog.Description>
    </Dialog.Header>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void disable();
      }}
      class="space-y-md"
    >
      <label for="disable-password">{t.password}</label><Input
        id="disable-password"
        type="password"
        autocomplete="current-password"
        bind:value={disablePassword}
        aria-invalid={disableError === t.invalidPassword}
        aria-describedby={disableError === t.invalidPassword
          ? 'disable-password-error'
          : undefined}
      />{#if disableError}<p
          id={disableError === t.invalidPassword
            ? 'disable-password-error'
            : undefined}
          role="alert"
          class="text-error"
        >
          <CircleAlert class="inline size-4" aria-hidden="true" />
          {disableError}
        </p>{/if}<Button type="submit" disabled={busy || disableWait > 0}>
        {t.deactivate}
      </Button>
      {#if disableWait}<p role="status">
          {t.wait}
          {disableWait}
          {t.seconds}
        </p>{/if}
    </form>
  </Dialog.Content>
</Dialog.Root>
