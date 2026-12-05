<script lang="ts">
  import { Skeleton } from '$lib/components/ui/skeleton';
</script>

<div>
  {#each [0, 1, 2, 3, 4] as row (row)}
    <div
      class="flex h-4xl flex-col justify-center gap-sm border-b border-rule py-sm"
    >
      <Skeleton class="h-md w-3/4" />
      <div class="flex items-center gap-sm">
        <Skeleton class="h-lg w-3xl rounded-full" />
        <Skeleton class="h-md w-3xl" />
        <Skeleton class="h-md w-2xl" />
      </div>
    </div>
  {/each}
</div>
