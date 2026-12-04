<script lang="ts">
  import type { MediaItem } from '@fo/shared/dto';
  import { settingsText as t } from '@fo/shared/ui-text/settings';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { Button } from '$lib/components/ui/button';
  let {
    id,
    label,
    media,
    invalid = false,
    onchoose,
    onremove,
  }: {
    id: string;
    label: string;
    media: MediaItem | null;
    invalid?: boolean;
    onchoose: () => void;
    onremove: () => void;
  } = $props();
</script>

<div class="grid gap-sm" {id}>
  <span class="text-label-md">{label}</span>
  {#if media}<img
      src={media.thumbUrl}
      alt={media.altText ?? ''}
      width={media.width}
      height={media.height}
      class="max-h-4xl max-w-full w-auto justify-self-start object-contain object-left"
      class:ring-2={invalid}
      class:ring-error={invalid}
    />{/if}
  <div class="flex flex-wrap gap-sm">
    <Button
      type="button"
      variant="outline"
      onclick={onchoose}
      aria-invalid={invalid}
    >
      {media ? t.changeImage : t.selectImage}
    </Button>{#if media}<Button
        type="button"
        variant="ghost"
        onclick={onremove}
      >
        {t.removeImage}
      </Button>{/if}
  </div>
  {#if invalid}<p class="flex items-start gap-sm text-error text-body-sm">
      <CircleAlert aria-hidden="true" class="shrink-0" />{t.mediaMissing}
    </p>{/if}
</div>
