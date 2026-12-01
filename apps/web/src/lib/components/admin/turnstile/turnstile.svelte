<script lang="ts">
  import { onMount } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { CircleAlert } from '@lucide/svelte';
  import { authText as t } from '@fo/shared/ui-text/auth';
  import { loadTurnstile } from './loader';
  let { siteKey, token = $bindable('') }: { siteKey: string; token?: string } =
    $props();
  let element: HTMLDivElement;
  let state = $state<'loading' | 'ready' | 'error'>('loading');
  let widget: string | undefined;
  let api: Awaited<ReturnType<typeof loadTurnstile>> | undefined;
  let stopped = false;
  async function start() {
    state = 'loading';
    try {
      api = await loadTurnstile();
      if (stopped) return;
      widget = api.render(element, {
        sitekey: siteKey,
        language: 'es',
        theme: 'light',
        callback: (value: string) => {
          token = value;
          state = 'ready';
        },
        'expired-callback': () => {
          token = '';
          state = 'error';
        },
        'timeout-callback': () => {
          token = '';
          state = 'error';
        },
        'unsupported-callback': () => {
          token = '';
          state = 'error';
        },
        'error-callback': () => {
          token = '';
          state = 'error';
        },
      });
    } catch {
      if (!stopped) state = 'error';
    }
  }
  export function reset() {
    token = '';
    state = 'loading';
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
  {#if state === 'loading'}<p role="status" class="text-body-sm text-muted">
      {t.verificationLoading}
    </p>{/if}
  {#if state === 'ready'}<p role="status" class="text-body-sm text-success">
      {t.verificationReady}
    </p>{/if}
  {#if state === 'error'}<p role="alert" class="text-body-sm text-error">
      <CircleAlert aria-hidden="true" class="inline size-4" />
      {t.verificationError}
    </p>
    <Button variant="outline" onclick={retry}>
      {t.retryVerification}
    </Button>{/if}
</div>
