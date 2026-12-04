<script lang="ts">
  import type { MediaItem } from '@fo/shared/dto';
  import { settingsText as t } from '@fo/shared/ui-text/settings';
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
      class="max-h-48 max-w-full object-contain object-left"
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
  {#if invalid}<p class="text-error text-body-sm">{t.mediaMissing}</p>{/if}
</div>
