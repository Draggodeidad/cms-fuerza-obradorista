<script lang="ts">
  import { onMount } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { authText as t } from '@fo/shared/ui-text/auth';
  import { loadTurnstile } from './loader';
  let { siteKey, token = $bindable('') }: { siteKey: string; token?: string } =
    $props();
  let element: HTMLDivElement;
  let status = $state<'loading' | 'ready' | 'error'>('loading');
  let expired = $state(false);
  let widget: string | undefined;
  let api: Awaited<ReturnType<typeof loadTurnstile>> | undefined;
  let stopped = false;
  async function start() {
    status = 'loading';
    expired = false;
    try {
      api = await loadTurnstile();
      if (stopped) return;
      widget = api.render(element, {
        sitekey: siteKey,
        language: 'es',
        theme: 'light',
        callback: (value: string) => {
          token = value;
          status = 'ready';
        },
        'expired-callback': () => {
          expired = true;
          token = '';
          status = 'error';
        },
        'timeout-callback': () => {
          token = '';
          status = 'error';
        },
        'unsupported-callback': () => {
          token = '';
          status = 'error';
        },
        'error-callback': () => {
          token = '';
          status = 'error';
        },
      });
    } catch {
      if (!stopped) status = 'error';
    }
  }
  export function reset() {
    token = '';
    expired = false;
    status = 'loading';
    if (api && widget) api.reset(widget);
  }
  function retry() {
    if (api && widget) reset();
    else void start();
  }
  onMount(() => {
    void start();
    return () => {
      stopped = true;
      if (api && widget) api.remove(widget);
    };
  });
</script>

<div class="space-y-sm">
  <div bind:this={element}></div>
  {#if status === 'loading'}<p role="status" class="text-body-sm text-muted">
      {t.verificationLoading}
    </p>{/if}
  {#if status === 'ready'}<p role="status" class="text-body-sm text-success">
      {t.verificationReady}
    </p>{/if}
  {#if status === 'error'}<p role="alert" class="text-body-sm text-error">
      <CircleAlert aria-hidden="true" class="inline size-4" />
      {expired ? t.verificationExpired : t.verificationError}
    </p>
    <Button variant="outline" onclick={retry}>
      {t.retryVerification}
    </Button>{/if}
</div>
