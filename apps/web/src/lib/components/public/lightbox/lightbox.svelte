<script lang="ts">
  import { onMount } from 'svelte';
  import ResponsiveImage from '$lib/components/public/media/responsive-image.svelte';
  import type { PublicAlbum } from '@fo/shared/schemas/public';
  import { publicAlbumText as t } from '@fo/shared/ui-text/public-album';
  let { photos }: { photos: PublicAlbum['photos'] } = $props();
  let dialog: HTMLDialogElement;
  let opener: HTMLButtonElement;
  let current = $state(0);
  let image: HTMLImageElement;
  let active = false;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let reduced = false;
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const photo = $derived(photos[current]!);
  function open(index: number, event: MouseEvent) {
    opener = event.currentTarget as HTMLButtonElement;
    current = index;
    dialog.showModal();
    preload();
  }
  function close() {
    dialog.close();
  }
  function restore() {
    image.style.transform = '';
    opener?.focus();
  }
  function move(step: number) {
    current = (current + step + photos.length) % photos.length;
    preload();
  }
  function keydown(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button')];
      const index = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      event.preventDefault();
      buttons[
        (index + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length
      ]?.focus();
    }
    if (photos.length > 1 && event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
    if (photos.length > 1 && event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
  }
  function gesture(event: PointerEvent) {
    if (event.type === 'pointerdown') {
      if (event.pointerType !== 'touch') return;
      reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      startX = event.clientX;
      startY = event.clientY;
      startTime = performance.now();
      active = true;
      if (event.isTrusted)
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      return;
    }
    if (!active) return;
    const x = event.clientX - startX;
    const y = event.clientY - startY;
    const horizontal = Math.abs(x) > Math.abs(y);
    if (event.type === 'pointermove') {
      if (!reduced) {
        image.style.transform = horizontal
          ? `translateX(${photos.length > 1 ? x : 0}px)`
          : `translateY(${Math.max(0, y)}px)`;
      }
      return;
    }
    active = false;
    image.style.transform = '';
    if (event.type === 'pointercancel') return;
    const elapsed = performance.now() - startTime;
    if (!horizontal && y > 30 && (y > 100 || y / elapsed > 0.5)) close();
    if (
      horizontal &&
      photos.length > 1 &&
      Math.abs(x) > 30 &&
      (Math.abs(x) > 80 || Math.abs(x) / elapsed > 0.5)
    )
      move(x < 0 ? 1 : -1);
  }
  function preload() {
    if (photos.length < 2) return;
    for (const offset of [-1, 1]) {
      const image = new Image();
      image.src =
        photos[(current + offset + photos.length) % photos.length]!.media.url;
    }
  }
</script>

<div class="grid grid-cols-2 gap-sm py-xl md:grid-cols-3 md:gap-lg">
  {#each photos as item, index (item.media.id)}
    <button
      type="button"
      class="aspect-square min-h-touch-target overflow-hidden focus-visible:outline-focus"
      disabled={!ready}
      aria-label={t.open(index + 1, photos.length)}
      onclick={(event) => open(index, event)}
    >
      <ResponsiveImage
        media={item.media}
        sizes="(min-width: 768px) 33vw, 50vw"
      />
    </button>
  {/each}
</div>
<dialog
  bind:this={dialog}
  aria-modal="true"
  aria-label={t.viewer}
  onclose={restore}
  onkeydown={keydown}
  class="viewer fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-on-primary"
>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between gap-md px-md py-sm">
      <span aria-live="polite" class="text-label-md">
        {t.count(current + 1, photos.length)}
      </span>
      <button
        type="button"
        class="focus-on-dark min-h-touch-target min-w-touch-target px-md"
        onclick={close}
      >
        {t.close}
      </button>
    </div>
    <div
      class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden touch-none"
      onpointerdown={gesture}
      onpointermove={gesture}
      onpointerup={gesture}
      onpointercancel={gesture}
      role="presentation"
    >
      <img
        bind:this={image}
        src={photo.media.url}
        alt={photo.media.altText}
        width={photo.media.width}
        height={photo.media.height}
        class="max-h-full max-w-full object-contain"
        draggable="false"
      />
    </div>
    {#if photo.caption || photo.media.credit}
      <div class="mx-auto w-full max-w-reading-max px-md py-md text-body-sm">
        {#if photo.caption}<p>{photo.caption}</p>{/if}
        {#if photo.media.credit}<p>{t.credit} {photo.media.credit}</p>{/if}
      </div>
    {/if}
    {#if photos.length > 1}
      <div class="flex justify-between gap-md px-md pb-md">
        <button
          type="button"
          class="focus-on-dark min-h-touch-target px-md"
          onclick={() => move(-1)}
        >
          {t.previous}
        </button>
        <button
          type="button"
          class="focus-on-dark min-h-touch-target px-md"
          onclick={() => move(1)}
        >
          {t.next}
        </button>
      </div>
    {/if}
  </div>
</dialog>

<style>
  .viewer::backdrop {
    background: var(--color-ink);
  }
</style>
