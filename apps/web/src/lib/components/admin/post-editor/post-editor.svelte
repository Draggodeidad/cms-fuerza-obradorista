<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { toast } from 'svelte-sonner';
  import type {
    CategoryItem,
    PostDetail,
    CreatePostInput,
    UpdatePostInput,
  } from '@fo/shared/schemas/posts';
  import type { ContentDocument } from '@fo/shared/content/schema';
  import { postEditorText as t } from '@fo/shared/ui-text/post-editor';
  import { createApi, call, type ApiFailure } from '$lib/api-client';
  import Editor from '$lib/components/admin/editor/editor.svelte';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';

  let { id }: { id?: string | undefined } = $props();
  let post = $state<PostDetail | null>(null);
  let categories = $state<CategoryItem[]>([]);
  let title = $state(''),
    excerpt = $state(''),
    categoryId = $state('cat_noticia');
  let content = $state<ContentDocument>({ type: 'doc', content: [] });
  let valid = $state(true),
    loading = $state(true),
    busy = $state(false),
    error = $state('');
  let baseline = $state('');
  const values = (): CreatePostInput => ({
    title,
    excerpt,
    categoryId,
    contentJson: content,
  });
  let dirty = $derived(JSON.stringify(values()) !== baseline);
  function apply(value: PostDetail) {
    post = value;
    title = value.title;
    excerpt = value.excerpt;
    categoryId = value.categoryId;
    content = value.contentJson;
    baseline = JSON.stringify(values());
  }
  function failure(f: ApiFailure) {
    return f.kind === 'api' || f.kind === 'auth' ? f.message : t.genericError;
  }
  async function load() {
    loading = true;
    error = '';
    const api = createApi(fetch);
    const cats = await call(api.api.admin.categories.$get({ query: {} }));
    if (!cats.ok) {
      error = failure(cats.error);
      loading = false;
      return;
    }
    categories = cats.data;
    if (id) {
      const result = await call(
        api.api.admin.posts[':id'].$get({ param: { id }, query: {} }),
      );
      if (!result.ok) {
        error = failure(result.error);
        loading = false;
        return;
      }
      apply(result.data);
    } else baseline = JSON.stringify(values());
    loading = false;
  }
  onMount(() => {
    void load();
  });
  async function save() {
    if (busy || !valid) return;
    busy = true;
    error = '';
    const api = createApi(fetch);
    if (!post) {
      const result = await call(
        api.api.admin.posts.$post({ json: values(), query: {} }),
      );
      if (result.ok) {
        apply(result.data);
        toast.success(t.created);
        await goto(
          resolve('/admin/(session)/(panel)/(gated)/notas/[id]', {
            id: result.data.id,
          }),
        );
      } else error = failure(result.error);
    } else {
      const current = values();
      const previous = JSON.parse(baseline) as CreatePostInput;
      const changes: UpdatePostInput = { updatedAt: post.updatedAt };
      for (const key of [
        'title',
        'excerpt',
        'categoryId',
        'contentJson',
      ] as const) {
        if (JSON.stringify(current[key]) !== JSON.stringify(previous[key])) {
          Object.assign(changes, { [key]: current[key] });
        }
      }
      const result = await call(
        api.api.admin.posts[':id'].$patch({
          param: { id: post.id },
          query: {},
          json: changes,
        }),
      );
      if (result.ok) {
        apply(result.data);
        toast.success(t.updated);
      } else error = failure(result.error);
    }
    busy = false;
  }
</script>

{#if loading}
  <p role="status">{t.loading}</p>
{:else if error && id && !post}
  <div role="alert">{error || t.loadError}</div>
  <Button onclick={load}>{t.retry}</Button>
  <a href={resolve('/admin/(session)/(panel)/(gated)/notas')}>{t.back}</a>
{:else}
  <div class="grid gap-lg">
    <header class="flex flex-wrap items-center justify-between gap-md">
      <h1 class="text-ui-title">{post ? t.editTitle : t.newTitle}</h1>
      <div class="flex items-center gap-md">
        <span role="status">
          {busy ? t.saving : dirty ? t.unsaved : t.saved}
        </span><Button disabled={busy || !valid} onclick={save}>
          {t.save}
        </Button>
      </div>
    </header>
    {#if error}<p role="alert" class="text-error">{error}</p>{/if}
    <div class="grid gap-lg lg:grid-cols-2">
      <div class="grid min-w-0 content-start gap-lg">
        <label class="grid gap-sm" for="post-title">
          {t.title}<Input id="post-title" bind:value={title} maxlength={300} />
        </label>
        <label class="grid gap-sm" for="post-excerpt">
          {t.excerpt}<textarea
            id="post-excerpt"
            bind:value={excerpt}
            maxlength={2000}
            class="min-h-touch-target w-full rounded-md border border-rule p-md"
          ></textarea>
        </label>
        <Editor
          id="post-content"
          label={t.body}
          userId={page.data.user.id}
          isAdmin={page.data.user.role === 'admin'}
          bind:value={content}
          bind:valid
        />
      </div>
      <aside class="grid min-w-0 content-start gap-md">
        <h2 class="text-ui-section">{t.details}</h2>
        <label class="grid gap-sm" for="post-category">
          {t.category}<select
            id="post-category"
            bind:value={categoryId}
            class="min-h-touch-target rounded-md border border-rule p-sm"
          >
            {#each categories as category (category.id)}<option
                value={category.id}
              >
                {category.name}
              </option>{/each}
          </select>
        </label>
      </aside>
    </div>
  </div>
{/if}
