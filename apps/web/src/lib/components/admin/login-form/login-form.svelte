<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import { loginText as t } from '@fo/shared/ui-text/login';
  import { authErrorText } from '@fo/shared/ui-text/auth';
  import { callAuth, createAuth, type ApiFailure } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import Turnstile from '$lib/components/admin/turnstile/turnstile.svelte';
  import { readSession } from '$lib/session/read-session';
  import { nextStep, safeRedirectTo } from '$lib/session/next-step';

  let {
    siteKey,
    redirectTo = null,
  }: { siteKey: string; redirectTo?: string | null } = $props();
  const auth = createAuth();
  let phase = $state<'login' | 'totp' | 'backup' | 'blocked' | 'backup-used'>(
    'login',
  );
  let email = $state('');
  let password = $state('');
  let showPassword = $state(false);
  let code = $state('');
  let token = $state('');
  let widget = $state<Turnstile>();
  let busy = $state(false);
  let pendingSession = $state(false);
  let pendingBackup = false;
  let error = $state('');
  let remaining = $state(0);
  let deadline = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  let errorElement = $state<HTMLDivElement>();
  let heading = $state<HTMLHeadingElement>();
  let announcement = $state('');
  async function focusHeading() {
    await tick();
    heading?.focus();
  }
  let destination = '/admin';
  onDestroy(() => clearInterval(timer));

  async function showError(failure: ApiFailure) {
    if (failure.kind === 'auth' && failure.code === 'BANNED_USER') {
      phase = 'blocked';
      error = '';
      await focusHeading();
      return;
    }
    if (
      failure.kind === 'auth' &&
      failure.code === 'INVALID_TWO_FACTOR_COOKIE'
    ) {
      phase = 'login';
      code = '';
    }
    if (failure.kind === 'rate-limited') {
      deadline = Date.now() + failure.retryAfterSeconds * 1000;
      const update = () => {
        remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        if (!remaining) {
          clearInterval(timer);
          announcement = t.retryReady;
        }
      };
      clearInterval(timer);
      update();
      announcement = t.retryAfter(remaining);
      timer = setInterval(update, 250);
      error = '';
    } else {
      error =
        failure.kind === 'auth'
          ? failure.message
          : failure.kind === 'network'
            ? t.network
            : t.unexpected;
    }
    await tick();
    errorElement?.focus();
  }
  async function finish(usedBackup = false) {
    pendingBackup = usedBackup;
    try {
      const user = await readSession(fetch);
      if (!user) throw new Error('No session');
      pendingSession = false;
      const step = nextStep(user);
      destination = step === 'ok' ? safeRedirectTo(redirectTo) : step;
      if (usedBackup && user) {
        phase = 'backup-used';
        await focusHeading();
      } else window.location.assign(destination);
    } catch {
      pendingSession = true;
      error = t.network;
      await tick();
      errorElement?.focus();
    }
  }
  async function submitLogin() {
    if (busy || remaining || (!token && !pendingSession)) return;
    if (pendingSession) {
      busy = true;
      await finish(pendingBackup);
      busy = false;
      return;
    }
    busy = true;
    error = '';
    const freshToken = token;
    token = '';
    const result = await callAuth((options) =>
      auth.signIn.email({
        email,
        password,
        fetchOptions: {
          ...options,
          headers: { 'x-captcha-response': freshToken },
        },
      }),
    );
    if (!result.ok) {
      widget?.reset();
      await showError(result.error);
    } else if (
      result.data &&
      'twoFactorRedirect' in result.data &&
      result.data.twoFactorRedirect
    ) {
      phase = 'totp';
      password = '';
      await focusHeading();
    } else await finish();
    busy = false;
  }
  async function submitCode() {
    if (pendingSession && !busy) {
      busy = true;
      await finish(pendingBackup);
      busy = false;
      return;
    }
    if (
      busy ||
      remaining ||
      !code ||
      (phase === 'totp' && !/^\d{6}$/.test(code))
    )
      return;
    busy = true;
    error = '';
    const backup = phase === 'backup';
    const result = backup
      ? await callAuth((options) =>
          auth.twoFactor.verifyBackupCode({ code, fetchOptions: options }),
        )
      : await callAuth((options) =>
          auth.twoFactor.verifyTotp({ code, fetchOptions: options }),
        );
    if (!result.ok) await showError(result.error);
    else await finish(backup);
    busy = false;
  }
  async function changeState(next: 'login' | 'totp' | 'backup') {
    phase = next;
    code = '';
    error = '';
    pendingSession = false;
    await focusHeading();
  }
  function inputCode(event: Event) {
    code = (event.currentTarget as HTMLInputElement).value
      .replace(/\D/g, '')
      .slice(0, 6);
    if (code.length === 6) void submitCode();
  }
</script>

<section
  class="w-full max-w-reading-max rounded-md border border-rule bg-surface p-md sm:p-xl"
>
  {#if phase === 'blocked'}
    <h1 class="text-ui-title" tabindex="-1" bind:this={heading}>{t.blocked}</h1>
    <p class="mt-md flex gap-sm text-body-md text-error">
      <CircleAlert
        aria-hidden="true"
        class="shrink-0"
      />{authErrorText.BANNED_USER}
    </p>
    <Button
      class="mt-lg"
      variant="outline"
      onclick={() => changeState('login')}
    >
      {t.back}
    </Button>
  {:else if phase === 'backup-used'}
    <h1 class="text-ui-title" tabindex="-1" bind:this={heading}>
      {t.backupTitle}
    </h1>
    <p class="mt-md text-body-md">{t.backupUsed}</p>
    <Button class="mt-lg" onclick={() => window.location.assign(destination)}>
      {t.continue}
    </Button>
  {:else}
    <h1 class="text-ui-title" tabindex="-1" bind:this={heading}>
      {phase === 'login'
        ? t.title
        : phase === 'totp'
          ? t.challenge
          : t.backupTitle}
    </h1>
    <p class="mt-sm text-body-sm text-muted">
      {phase === 'login'
        ? t.intro
        : phase === 'totp'
          ? t.challengeHelp
          : t.backupHelp}
    </p>
    <div
      class:mt-md={!!error}
      tabindex="-1"
      bind:this={errorElement}
      aria-live="polite"
    >
      {#if error}<p class="flex gap-sm text-body-sm text-error">
          <CircleAlert aria-hidden="true" class="size-4 shrink-0" />{error}
        </p>{/if}
    </div>
    <div aria-live="polite" class="sr-only">{announcement}</div>
    {#if remaining}<p class="text-body-sm text-error">
        {t.retryAfter(remaining)}
      </p>{/if}
    {#if phase === 'login'}
      <form
        class="mt-lg flex flex-col gap-lg"
        onsubmit={(event) => {
          event.preventDefault();
          void submitLogin();
        }}
      >
        <div class="flex flex-col gap-sm">
          <label for="login-email" class="text-label-md">{t.email}</label><Input
            id="login-email"
            name="email"
            type="email"
            autocomplete="username"
            required
            bind:value={email}
            disabled={busy}
          />
        </div>
        <div class="flex flex-col gap-sm">
          <label for="login-password" class="text-label-md">{t.password}</label>
          <div class="flex">
            <Input
              class="rounded-r-none"
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autocomplete="current-password"
              required
              bind:value={password}
              disabled={busy}
            /><Button
              variant="outline"
              size="icon"
              class="rounded-l-none border-l-0"
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              aria-pressed={showPassword}
              onclick={() => (showPassword = !showPassword)}
              disabled={busy}
            >
              {#if showPassword}<EyeOff aria-hidden="true" />{:else}<Eye
                  aria-hidden="true"
                />{/if}
            </Button>
          </div>
        </div>
        <Turnstile {siteKey} bind:token bind:this={widget} />
        <Button
          type="submit"
          class="w-full disabled:opacity-100 disabled:bg-rule disabled:text-ink"
          aria-busy={busy}
          disabled={busy || remaining > 0 || (!token && !pendingSession)}
        >
          {#if busy}<span
              aria-hidden="true"
              class="mr-sm inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            ></span>{/if}
          {busy ? t.loading : pendingSession ? t.retrySession : t.submit}
        </Button>
        <p class="text-body-sm text-muted">{t.help}</p>
      </form>
    {:else}
      <form
        class="mt-lg flex flex-col gap-lg"
        onsubmit={(event) => {
          event.preventDefault();
          void submitCode();
        }}
      >
        <div class="flex flex-col gap-sm">
          <label for="login-code" class="text-label-md">
            {phase === 'totp' ? t.code : t.backupCode}
          </label>
          {#if phase === 'totp'}<Input
              id="login-code"
              name="code"
              inputmode="numeric"
              autocomplete="one-time-code"
              value={code}
              oninput={inputCode}
              aria-describedby="totp-help"
              required
              disabled={busy}
            />
            <p id="totp-help" class="text-body-sm text-muted">{t.codeHelp}</p>
          {:else}<Input
              id="login-code"
              name="backup-code"
              autocomplete="off"
              bind:value={code}
              required
              disabled={busy}
            />{/if}
        </div>
        <Button
          type="submit"
          class="w-full disabled:opacity-100 disabled:bg-rule disabled:text-ink"
          aria-busy={busy}
          disabled={busy ||
            remaining > 0 ||
            (!pendingSession &&
              (phase === 'totp' ? !/^\d{6}$/.test(code) : !code))}
        >
          {#if busy}<span
              aria-hidden="true"
              class="mr-sm inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            ></span>{/if}
          {busy ? t.verifying : pendingSession ? t.retrySession : t.verify}
        </Button>
        <div class="flex flex-wrap gap-sm">
          <Button
            variant="outline"
            onclick={() => changeState(phase === 'totp' ? 'backup' : 'totp')}
            disabled={busy}
          >
            {phase === 'totp' ? t.backup : t.useTotp}
          </Button><Button
            variant="ghost"
            onclick={() => changeState('login')}
            disabled={busy}
          >
            {t.back}
          </Button>
        </div>
      </form>
    {/if}
  {/if}
</section>
