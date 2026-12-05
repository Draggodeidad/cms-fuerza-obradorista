<script lang="ts">
  import { tick, onDestroy, onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import { invalidateAll } from '$app/navigation';
  import { encode } from 'uqr';
  import { callAuth, createAuth, type ApiFailure } from '$lib/api-client';
  import { Button, buttonVariants } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { accountText as t } from '@fo/shared/ui-text/account';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  let {
    oncancel,
    oncomplete,
    onverified,
    forced = false,
  }: {
    oncancel: () => void;
    oncomplete: () => void;
    onverified: () => void;
    forced?: boolean;
  } = $props();
  let step = $state(1),
    password = $state(''),
    code = $state(''),
    uri = $state(''),
    codes = $state<string[]>([]),
    saved = $state(false),
    error = $state(''),
    busy = $state(false),
    wait = $state(0);
  let heading: HTMLHeadingElement;
  let timer: ReturnType<typeof setInterval> | undefined;
  let printFrame: HTMLIFrameElement | undefined;
  const matrix = $derived(uri ? encode(uri).data : []);
  const secret = $derived(
    uri ? new URL(uri).searchParams.get('secret') || '' : '',
  );
  function clear() {
    printFrame?.remove();
    printFrame = undefined;
    password = '';
    code = '';
    uri = '';
    codes = [];
  }
  onMount(() => heading?.focus());
  onDestroy(() => {
    clear();
    if (timer) clearInterval(timer);
  });
  async function go(n: number) {
    step = n;
    error = '';
    await tick();
    heading?.focus();
  }
  function failure(e: ApiFailure) {
    if (e.kind === 'session-expired') {
      window.location.assign('/admin/login?redirectTo=%2Fadmin%2Fcuenta');
      return;
    }
    if (e.kind === 'rate-limited') {
      wait = e.retryAfterSeconds;
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        wait--;
        if (wait <= 0) clearInterval(timer);
      }, 1000);
      return;
    }
    if (e.kind === 'auth' && e.code === 'TOTP_ALREADY_ENABLED') {
      void invalidateAll();
      oncomplete();
      return;
    }
    error =
      e.kind === 'auth' && e.code === 'INVALID_PASSWORD'
        ? t.invalidPassword
        : e.kind === 'auth' && e.code === 'INVALID_CODE'
          ? t.invalidCode
          : e.kind === 'network'
            ? t.network
            : t.generic;
    if (
      e.kind === 'auth' &&
      (e.code === 'INVALID_PASSWORD' || e.code === 'INVALID_CODE')
    ) {
      void tick().then(() =>
        document
          .getElementById(
            e.code === 'INVALID_PASSWORD' ? 'two-password' : 'two-code',
          )
          ?.focus(),
      );
    }
  }
  async function enable() {
    if (!password || busy || wait) return;
    error = '';
    busy = true;
    const result = await callAuth((o) =>
      createAuth().twoFactor.enable({ password, fetchOptions: o }),
    );
    password = '';
    busy = false;
    if (!result.ok) return failure(result.error);
    if (!result.data || !('totpURI' in result.data)) {
      error = t.generic;
      return;
    }
    uri = result.data.totpURI;
    codes = result.data.backupCodes;
    await go(2);
  }
  async function verify() {
    if (!/^\d{6}$/.test(code) || busy || wait) {
      error = t.invalidCode;
      await tick();
      document.getElementById('two-code')?.focus();
      return;
    }
    error = '';
    busy = true;
    const result = await callAuth((o) =>
      createAuth().twoFactor.verifyTotp({ code, fetchOptions: o }),
    );
    busy = false;
    if (!result.ok) return failure(result.error);
    code = '';
    uri = '';
    onverified();
    await go(4);
  }
  async function finish() {
    if (!saved) return;
    clear();
    await invalidateAll();
    await go(5);
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([codes.join('\n')], { type: 'text/plain' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codigos-de-respaldo.txt';
    a.click();
    URL.revokeObjectURL(url);
  }
  function printCodes() {
    printFrame?.remove();
    const frame = document.createElement('iframe');
    printFrame = frame;
    frame.style.display = 'none';
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    if (doc) {
      const pre = doc.createElement('pre');
      pre.textContent = codes.join('\n');
      doc.body.appendChild(pre);
      const printWindow = frame.contentWindow;
      if (printWindow) {
        printWindow.onafterprint = () => {
          frame.remove();
          if (printFrame === frame) printFrame = undefined;
        };
        printWindow.focus();
        printWindow.print();
        setTimeout(() => frame.remove(), 60_000);
      } else frame.remove();
    } else frame.remove();
  }
</script>

<div class="space-y-lg">
  {#if step < 5}<p class="text-body-sm text-muted">
      {t.step}
      {step}
      {t.of}
    </p>{/if}
  <h3 bind:this={heading} tabindex="-1" class="text-ui-section">
    {step === 1
      ? t.confirmPassword
      : step === 2
        ? t.scan
        : step === 3
          ? t.verify
          : step === 4
            ? t.backups
            : t.done}
  </h3>
  {#if step === 1}
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void enable();
      }}
      class="space-y-md"
    >
      <label class="block text-label-md" for="two-password">
        {t.password}
      </label><Input
        id="two-password"
        type="password"
        autocomplete="current-password"
        bind:value={password}
        aria-invalid={error === t.invalidPassword}
        aria-describedby={error === t.invalidPassword
          ? 'two-password-error'
          : undefined}
        required
      /><Button type="submit" disabled={busy || wait > 0}>{t.continue}</Button>
    </form>
  {:else if step === 2}
    <p>{t.scanHelp}</p>
    <svg
      class="size-48 bg-surface p-md"
      viewBox={`-4 -4 ${matrix.length + 8} ${matrix.length + 8}`}
      role="img"
      aria-label={t.scan}
    >
      <rect
        x="-4"
        y="-4"
        width={matrix.length + 8}
        height={matrix.length + 8}
        fill="white"
      />{#each matrix as row, y (y)}{#each row as cell, x (x)}{#if cell}<rect
              {x}
              {y}
              width="1"
              height="1"
              fill="black"
            />{/if}{/each}{/each}
    </svg>
    <p class="break-all">{t.secret}: {secret.match(/.{1,4}/g)?.join(' ')}</p>
    <div class="flex flex-wrap items-center gap-sm">
      <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- otpauth is an external application protocol -->
      <a class={buttonVariants({ variant: 'outline' })} href={uri}>
        {t.openApp}
      </a>
      <Button
        variant="outline"
        onclick={() => navigator.clipboard.writeText(secret)}
      >
        {t.copy}
      </Button>
    </div>
    <div><Button onclick={() => go(3)}>{t.continue}</Button></div>
  {:else if step === 3}
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void verify();
      }}
      class="space-y-md"
    >
      <label for="two-code" class="block text-label-md">{t.code}</label><Input
        id="two-code"
        bind:value={code}
        inputmode="numeric"
        autocomplete="one-time-code"
        pattern={'[0-9]{6}'}
        maxlength={6}
        aria-invalid={error === t.invalidCode}
        aria-describedby={error === t.invalidCode
          ? 'two-code-error'
          : undefined}
      /><Button type="submit" disabled={busy || wait > 0}>{t.continue}</Button>
    </form>
  {:else if step === 4}
    <p>{t.backupsHelp}</p>
    <ul class="grid grid-cols-2 gap-sm tabular-nums">
      {#each codes as item (item)}<li>{item}</li>{/each}
    </ul>
    <div class="flex flex-wrap gap-sm">
      <Button
        variant="outline"
        onclick={() => navigator.clipboard.writeText(codes.join('\n'))}
      >
        {t.copy}
      </Button><Button variant="outline" onclick={download}>
        {t.download}
      </Button><Button variant="outline" onclick={printCodes}>{t.print}</Button>
    </div>
    <label class="flex min-h-touch-target items-center gap-sm">
      <input type="checkbox" bind:checked={saved} />{t.saved}
    </label><Button disabled={!saved} onclick={finish}>{t.finish}</Button>
  {:else}<a
      href={resolve('/admin/(session)/(panel)/(gated)')}
      class="inline-flex min-h-touch-target items-center underline"
    >
      {t.panel}
    </a>{/if}
  {#if error}<p
      id={step === 1 && error === t.invalidPassword
        ? 'two-password-error'
        : step === 3 && error === t.invalidCode
          ? 'two-code-error'
          : undefined}
      role="alert"
      class="text-error"
    >
      <CircleAlert class="inline size-4" aria-hidden="true" />
      {error}
    </p>{/if}
  {#if wait}<p role="status">{t.wait} {wait} {t.seconds}</p>{/if}
  {#if step < 4 && (!forced || step > 1)}<Button
      variant="outline"
      onclick={() => {
        clear();
        if (forced) void go(1);
        else oncancel();
      }}
    >
      {t.cancel}
    </Button>{/if}
</div>
