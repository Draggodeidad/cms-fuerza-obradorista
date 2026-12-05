<script lang="ts">
  import { onMount } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { settingsText } from '@fo/shared/ui-text/settings';
  import { superForm } from 'sveltekit-superforms';
  import { zod4Client } from 'sveltekit-superforms/adapters';
  import * as Form from '$lib/components/ui/form';
  import type {
    CategoryItem,
    RenameCategoryInput,
  } from '@fo/shared/schemas/posts';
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
  let rowErrors = $state<Record<string, string>>({});
  let loadRequestId = $state('');
  let editSequence = 0;
  let saving = $state(false);
  const categoryForm = superForm<RenameCategoryInput>(
    { name: '' },
    {
      SPA: true,
      validators: zod4Client(renameCategorySchema),
      dataType: 'json',
    },
  );
  const { form: categoryData } = categoryForm;
  $effect(() => {
    const row = rows.find((entry) => entry.id === editing);
    $categoryData = row ? { name, updatedAt: row.updatedAt } : { name };
  });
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
    let responseId = '';
    const fetchWithId: typeof fetch = async (...args) => {
      const response = await fetch(...args);
      responseId = response.headers.get('x-request-id') ?? '';
      return response;
    };
    const response = await call(
      createApi(fetchWithId).api.admin.categories.$get({ query: {} }),
    );
    loading = false;
    loadRequestId = responseId;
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
    ++editSequence;
    editing = null;
    fieldError = '';
  }
  async function save(row: CategoryItem) {
    if (saving) return;
    const sequence = editSequence;
    $categoryData = { name, updatedAt: row.updatedAt };
    const validated = await categoryForm.validateForm({
      update: true,
      focusOnError: false,
    });
    if (!validated.valid) {
      fieldError = t.invalid;
      return;
    }
    saving = true;
    let responseId = '';
    const fetchWithId: typeof fetch = async (...args) => {
      const response = await fetch(...args);
      responseId = response.headers.get('x-request-id') ?? '';
      return response;
    };
    const response = await call(
      createApi(fetchWithId).api.admin.categories[':id'].$patch({
        param: { id: row.id },
        query: {},
        json: validated.data,
      }),
    );
    saving = false;
    if (response.ok) {
      rows = rows.map((entry) => (entry.id === row.id ? response.data : entry));
      if (editing === row.id && editSequence === sequence) cancel();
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
          if (editing === row.id && editSequence === sequence) cancel();
          toast.error(
            responseId
              ? `${t.conflict} (${settingsText.requestId}: ${responseId})`
              : t.conflict,
          );
        } else rowErrors[row.id] = t.failure;
        return;
      }
      const message =
        response.error.code === 'NOT_FOUND'
          ? t.missing
          : response.error.code === 'VALIDATION_ERROR'
            ? (fieldErrors(response.error.details).name ??
              response.error.message)
            : response.error.message;
      rowErrors[row.id] = responseId
        ? `${message} (${settingsText.requestId}: ${responseId})`
        : message;
    } else
      rowErrors[row.id] = responseId
        ? `${t.failure} (${settingsText.requestId}: ${responseId})`
        : t.failure;
  }
</script>

<section aria-labelledby="categories-title" class="grid gap-md">
  <h2 id="categories-title" class="text-ui-section">{t.title}</h2>
  <p class="text-body-sm text-muted">{t.help}</p>
  {#if loading}<p role="status">{t.loading}</p>
  {:else if error}<ErrorNotice
      message={loadRequestId
        ? `${error} (${settingsText.requestId}: ${loadRequestId})`
        : error}
      onRetry={load}
    />
  {:else}<ul class="divide-y divide-rule border-y border-rule">
      {#each rows as row (row.id)}
        <li
          class="grid gap-sm py-md sm:flex sm:items-center sm:justify-between"
        >
          <div class="grid min-w-0 gap-xs">
            {#if editing === row.id}
              <Form.Field form={categoryForm} name="name">
                <Form.Control>
                  {#snippet children({ props })}
                    <label for={'category-' + row.id} class="text-label-md">
                      {t.name}
                    </label>
                    <Input
                      {...props}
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
                        class="flex items-start gap-sm text-error text-body-sm"
                      >
                        <CircleAlert
                          aria-hidden="true"
                          class="shrink-0"
                        />{fieldError}
                      </p>{/if}
                  {/snippet}
                </Form.Control>
              </Form.Field>
            {:else}<span class="text-label-md">{row.name}</span>{/if}
            {#if rowErrors[row.id]}<p
                role="alert"
                class="flex items-start gap-sm text-error text-body-sm"
              >
                <CircleAlert aria-hidden="true" class="shrink-0" />{rowErrors[
                  row.id
                ]}
              </p>{/if}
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
                  ++editSequence;
                  editing = row.id;
                  delete rowErrors[row.id];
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
