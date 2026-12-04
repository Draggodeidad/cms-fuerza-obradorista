<script lang="ts">
  import { onMount } from 'svelte';
  import type { CategoryItem } from '@fo/shared/schemas/posts';
  import { renameCategorySchema } from '@fo/shared/schemas/posts';
  import { categoriesText as t } from '@fo/shared/ui-text/categories';
  import { call, createApi, fieldErrors } from '$lib/api-client';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';
  import { toast } from '$lib/components/admin/toaster';

  let {
    dirty = $bindable(false),
    onsessionexpired,
  }: { dirty?: boolean; onsessionexpired: () => void } = $props();
  let rows = $state<CategoryItem[]>([]);
  let loading = $state(true);
  let error = $state('');
  let editing = $state<string | null>(null);
  let name = $state('');
  let fieldError = $state('');
  let saving = $state(false);
  $effect(() => {
    dirty =
      editing !== null &&
      name !== (rows.find((row) => row.id === editing)?.name ?? '');
  });
  onMount(() => {
    void load();
  });
  async function load() {
    loading = true;
    const response = await call(
      createApi(fetch).api.admin.categories.$get({ query: {} }),
    );
    loading = false;
    if (!response.ok) {
      if (response.error.kind === 'session-expired') onsessionexpired();
      error =
        response.error.kind === 'api' ? response.error.message : t.failure;
      return;
    }
    rows = response.data;
    error = '';
  }
  function cancel() {
    editing = null;
    fieldError = '';
  }
  async function save(row: CategoryItem) {
    if (saving) return;
    const parsed = renameCategorySchema.safeParse({
      name,
      updatedAt: row.updatedAt,
    });
    if (!parsed.success) {
      fieldError = t.invalid;
      return;
    }
    saving = true;
    const response = await call(
      createApi(fetch).api.admin.categories[':id'].$patch({
        param: { id: row.id },
        query: {},
        json: parsed.data,
      }),
    );
    saving = false;
    if (response.ok) {
      rows = rows.map((entry) => (entry.id === row.id ? response.data : entry));
      cancel();
      toast.success(t.saved);
      return;
    }
    if (response.error.kind === 'session-expired') {
      onsessionexpired();
      return;
    }
    if (response.error.kind === 'api') {
      if (response.error.code === 'EDIT_CONFLICT') {
        const latest = await call(
          createApi(fetch).api.admin.categories.$get({ query: {} }),
        );
        if (latest.ok) {
          const replacement = latest.data.find((entry) => entry.id === row.id);
          if (replacement)
            rows = rows.map((entry) =>
              entry.id === row.id ? replacement : entry,
            );
          cancel();
          toast.error(t.conflict);
        } else fieldError = t.failure;
        return;
      }
      fieldError =
        response.error.code === 'NOT_FOUND'
          ? t.missing
          : response.error.code === 'VALIDATION_ERROR'
            ? (fieldErrors(response.error.details).name ??
              response.error.message)
            : response.error.message;
    } else fieldError = t.failure;
  }
</script>

<section aria-labelledby="categories-title" class="grid gap-md">
  <h2 id="categories-title" class="text-ui-section">{t.title}</h2>
  <p class="text-body-sm text-muted">{t.help}</p>
  {#if loading}<p role="status">{t.loading}</p>
  {:else if error}<ErrorNotice message={error} onRetry={load} />
  {:else}<ul class="divide-y divide-rule border-y border-rule">
      {#each rows as row (row.id)}
        <li
          class="grid gap-sm py-md sm:flex sm:items-center sm:justify-between"
        >
          <div class="grid min-w-0 gap-xs">
            {#if editing === row.id}
              <label for={'category-' + row.id} class="text-label-md">
                {t.name}
              </label>
              <Input
                id={'category-' + row.id}
                bind:value={name}
                aria-invalid={!!fieldError}
                aria-describedby={fieldError
                  ? 'category-error-' + row.id
                  : undefined}
                onkeydown={(event) => {
                  if (event.key === 'Escape') cancel();
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    void save(row);
                  }
                }}
              />
              {#if fieldError}<p
                  id={'category-error-' + row.id}
                  role="alert"
                  class="text-error text-body-sm"
                >
                  {fieldError}
                </p>{/if}
            {:else}<span class="text-label-md">{row.name}</span>{/if}
            <span class="break-all text-body-sm text-muted">
              {t.address}: {row.slug}
            </span>
          </div>
          <div class="flex flex-wrap gap-sm">
            {#if editing === row.id}<Button
                disabled={saving}
                onclick={() => void save(row)}
              >
                {t.save}
              </Button><Button
                variant="outline"
                disabled={saving}
                onclick={cancel}
              >
                {t.cancel}
              </Button>
            {:else}<Button
                variant="outline"
                disabled={editing !== null}
                onclick={() => {
                  editing = row.id;
                  name = row.name;
                  fieldError = '';
                }}
              >
                {t.edit}
              </Button>{/if}
          </div>
        </li>
      {/each}
    </ul>{/if}
</section>
