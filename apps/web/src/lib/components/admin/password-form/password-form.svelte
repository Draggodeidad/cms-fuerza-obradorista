<script lang="ts">
  /** Reusable password change form. siteKey configures Turnstile; onsuccess runs after a successful change. Texts come from passwordText. */
  import { tick } from 'svelte';
  import { MIN_PASSWORD_LENGTH } from '@fo/shared/limits';
  import { Input } from '$lib/components/ui/input';
  import { passwordText as t } from '@fo/shared/ui-text/password';
  import { createAuth, callAuth } from '$lib/api-client';
  import Turnstile from '$lib/components/admin/turnstile/turnstile.svelte';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import { Progress } from '$lib/components/ui/progress';
  let {
    siteKey,
    onsuccess,
  }: { siteKey: string; onsuccess: () => void | Promise<void> } = $props();
  let current = $state('');
  let next = $state('');
  let confirm = $state('');
  let token = $state('');
  let showCurrent = $state(false);
  let showNext = $state(false);
  let showConfirm = $state(false);
  let attempted = $state(false);
  let busy = $state(false);
  let error = $state('');
  let changed = $state(false);
  let validationAlert = $state(false);
  async function retrySession() {
    busy = true;
    try {
      await onsuccess();
    } catch {
      error = t.sessionReadFailed;
    }
    busy = false;
  }
  let widget = $state<Turnstile>(undefined!);
  let currentError = $derived(attempted && !current ? t.empty : '');
  let nextError = $derived(
    attempted && !next
      ? t.empty
      : attempted && next.length < MIN_PASSWORD_LENGTH
        ? t.short
        : attempted && next.length > 128
          ? t.long
          : '',
  );
  let confirmError = $derived(
    attempted && !confirm
      ? t.empty
      : attempted && confirm !== next
        ? t.mismatch
        : '',
  );
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (changed || busy) return;
    attempted = true;
    error = '';
    if (
      !current ||
      next.length < MIN_PASSWORD_LENGTH ||
      next.length > 128 ||
      !confirm ||
      confirm !== next
    ) {
      validationAlert = true;
      await tick();
      document
        .querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }
    validationAlert = false;
    if (!token) {
      error = t.verification;
      return;
    }
    busy = true;
    const result = await callAuth((options) =>
      createAuth().changePassword({
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: true,
        fetchOptions: { ...options, headers: { 'x-captcha-response': token } },
      }),
    );
    widget.reset();
    if (result.ok) {
      changed = true;
      await retrySession();
    } else if (result.error.kind === 'session-expired') {
      window.location.assign(
        '/admin/login?redirectTo=' +
          encodeURIComponent('/admin/cuenta/contrasena'),
      );
    } else if (result.error.kind === 'auth') {
      error =
        result.error.code === 'INVALID_PASSWORD'
          ? t.currentIncorrect
          : result.error.code === 'PASSWORD_TOO_SHORT'
            ? t.short
            : result.error.code === 'PASSWORD_TOO_LONG'
              ? t.long
              : t.generic;
    } else
      error =
        result.error.kind === 'rate-limited'
          ? t.rate
          : result.error.kind === 'network'
            ? t.network
            : t.generic;
    busy = false;
  }
</script>

{#if changed}
  <div role="alert" class="text-body-md">{error || t.sessionReadFailed}</div>
  <Button onclick={retrySession} disabled={busy}>{t.retrySession}</Button>
{:else}
  <form onsubmit={submit} novalidate class="flex flex-col gap-lg">
    {#if validationAlert}<p role="alert" class="text-body-sm text-error">
        {t.validationSummary}
      </p>{/if}
    <div class="flex flex-col gap-sm">
      <label for="current-password" class="text-label-md">{t.current}</label>
      <div class="flex">
        <Input
          id="current-password"
          class="min-w-0 flex-1 rounded-r-none"
          type={showCurrent ? 'text' : 'password'}
          autocomplete="current-password"
          bind:value={current}
          aria-invalid={!!currentError}
          aria-describedby="current-error"
        /><Button
          variant="outline"
          class="rounded-l-none"
          onclick={() => (showCurrent = !showCurrent)}
          aria-pressed={showCurrent}
          aria-label={`${showCurrent ? t.hide : t.show}: ${t.current}`}
        >
          {#if showCurrent}<EyeOff aria-hidden="true" />{:else}<Eye
              aria-hidden="true"
            />{/if}
        </Button>
      </div>
      <p id="current-error" class="text-body-sm text-error">
        {#if currentError}<CircleAlert
            aria-hidden="true"
            class="inline size-4"
          />
          {currentError}{/if}
      </p>
    </div>
    <div class="flex flex-col gap-sm">
      <label for="new-password" class="text-label-md">{t.next}</label>
      <div class="flex">
        <Input
          id="new-password"
          class="min-w-0 flex-1 rounded-r-none"
          type={showNext ? 'text' : 'password'}
          autocomplete="new-password"
          bind:value={next}
          aria-invalid={!!nextError}
          aria-describedby="new-hint new-error"
        /><Button
          variant="outline"
          class="rounded-l-none"
          onclick={() => (showNext = !showNext)}
          aria-pressed={showNext}
          aria-label={`${showNext ? t.hide : t.show}: ${t.next}`}
        >
          {#if showNext}<EyeOff aria-hidden="true" />{:else}<Eye
              aria-hidden="true"
            />{/if}
        </Button>
      </div>
      <Progress
        aria-label={t.hint}
        aria-valuetext={next.length === 0
          ? t.strengthEmpty
          : next.length < MIN_PASSWORD_LENGTH
            ? t.strengthShort
            : next.length > 128
              ? t.long
              : t.strengthValid}
        max={MIN_PASSWORD_LENGTH}
        value={Math.min(next.length, MIN_PASSWORD_LENGTH)}
      />
      <p id="new-hint" class="text-body-sm text-muted">
        {t.hint}
        {next.length === 0
          ? t.strengthEmpty
          : next.length < MIN_PASSWORD_LENGTH
            ? t.strengthShort
            : next.length > 128
              ? t.long
              : t.strengthValid}
      </p>
      <p id="new-error" class="text-body-sm text-error">
        {#if nextError}<CircleAlert aria-hidden="true" class="inline size-4" />
          {nextError}{/if}
      </p>
    </div>
    <div class="flex flex-col gap-sm">
      <label for="confirm-password" class="text-label-md">{t.confirm}</label>
      <div class="flex">
        <Input
          id="confirm-password"
          class="min-w-0 flex-1 rounded-r-none"
          type={showConfirm ? 'text' : 'password'}
          autocomplete="new-password"
          bind:value={confirm}
          aria-invalid={!!confirmError}
          aria-describedby="confirm-error"
        /><Button
          variant="outline"
          class="rounded-l-none"
          onclick={() => (showConfirm = !showConfirm)}
          aria-pressed={showConfirm}
          aria-label={`${showConfirm ? t.hide : t.show}: ${t.confirm}`}
        >
          {#if showConfirm}<EyeOff aria-hidden="true" />{:else}<Eye
              aria-hidden="true"
            />{/if}
        </Button>
      </div>
      <p id="confirm-error" class="text-body-sm text-error">
        {#if confirmError}<CircleAlert
            aria-hidden="true"
            class="inline size-4"
          />
          {confirmError}{/if}
      </p>
    </div>
    <Turnstile {siteKey} bind:token bind:this={widget} />
    <p role="alert" class="text-body-sm text-error">
      {#if error}<CircleAlert aria-hidden="true" class="inline size-4" />
        {error}{/if}
    </p>
    <Button type="submit" disabled={busy}>{busy ? t.saving : t.submit}</Button>
  </form>
{/if}
