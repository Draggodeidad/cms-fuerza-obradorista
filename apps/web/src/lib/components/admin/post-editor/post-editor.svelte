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
    PostTransition,
  } from '@fo/shared/schemas/posts';
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import type { ContentDocument } from '@fo/shared/content/schema';
  import { postEditorText as t } from '@fo/shared/ui-text/post-editor';
  import {
    createApi,
    call,
    missingRequirements,
    type ApiFailure,
  } from '$lib/api-client';
  import { editorialText } from '@fo/shared/ui-text/editorial';
  import { utcToLocal, localToUtc } from '$lib/format';
  import Transitions from '$lib/components/admin/editorial/transitions.svelte';
  import Requirements from '$lib/components/admin/editorial/requirements.svelte';
  import SlugField from '$lib/components/admin/editorial/slug-field.svelte';
  import { takePublishMissing } from '$lib/components/admin/posts-list/publish-handoff';
  import { imageNodeId } from '$lib/components/admin/editor/node-views';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import MediaEdit from '$lib/components/admin/media-picker/media-edit.svelte';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import Editor from '$lib/components/admin/editor/editor.svelte';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';

  let { id }: { id?: string | undefined } = $props();
  let post = $state<PostDetail | null>(null);
  let categories = $state<CategoryItem[]>([]);
  let title = $state(''),
    excerpt = $state(''),
    categoryId = $state('cat_noticia');
  type Missing = { field: keyof typeof editorialText.fields; mediaId?: string };
  let cover = $state<MediaItem | null>(null),
    picker = $state(false),
    mediaEdit = $state(false);
  let editingMedia = $state<MediaItem | null>(null),
    stale = $state<StaleContent[]>([]),
    staleVisible = $state(true);
  let missing = $state<Missing[]>([]);
  let slug = $state(''),
    seoTitle = $state(''),
    seoDescription = $state(''),
    publishedAt = $state('');
  let featured = $state(false);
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
    ...(slug ? { slug } : {}),
    coverMediaId: cover?.id ?? null,
    isFeatured: featured,
    seoTitle: seoTitle || null,
    seoDescription: seoDescription || null,
  });
  let dirty = $derived(
    JSON.stringify(values()) !== baseline ||
      (!!post?.publishedAt && publishedAt !== utcToLocal(post.publishedAt)),
  );
  function apply(value: PostDetail) {
    post = value;
    title = value.title;
    excerpt = value.excerpt;
    categoryId = value.categoryId;
    cover = value.cover;
    content = value.contentJson;
    slug = value.slug;
    featured = value.isFeatured;
    seoTitle = value.seoTitle ?? '';
    seoDescription = value.seoDescription ?? '';
    publishedAt = value.publishedAt ? utcToLocal(value.publishedAt) : '';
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
      missing = takePublishMissing(id);
    } else baseline = JSON.stringify(values());
    loading = false;
  }
  onMount(() => {
    void load();
  });
  async function save() {
    if (busy || !valid) return false;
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
        'coverMediaId',
        'contentJson',
        'slug',
        'isFeatured',
        'seoTitle',
        'seoDescription',
      ] as const) {
        if (JSON.stringify(current[key]) !== JSON.stringify(previous[key])) {
          Object.assign(changes, { [key]: current[key] });
        }
      }
      if (
        publishedAt &&
        post.publishedAt &&
        publishedAt !== utcToLocal(post.publishedAt)
      )
        changes.publishedAt = localToUtc(publishedAt);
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
    return !error;
  }
  async function transition(action: PostTransition) {
    if (!post) return { code: 'NOT_FOUND', message: t.genericError };
    if (action === 'publish' && dirty && !(await save()))
      return { code: 'SAVE_FAILED', message: error || t.genericError };
    const result = await call(
      createApi(fetch).api.admin.posts[':id'][action].$post({
        param: { id: post.id },
        query: {},
        json: {},
      }),
    );
    if (!result.ok) {
      if (result.error.kind === 'api') {
        if (result.error.code === 'INVALID_TRANSITION') void load();
        return {
          code: result.error.code,
          message: result.error.message,
          details: {
            missing: missingRequirements(result.error.details).filter(
              (item): item is Missing =>
                Object.hasOwn(editorialText.fields, item.field),
            ),
          },
        };
      }
      return { code: 'ERROR', message: failure(result.error) };
    }
    apply(result.data);
    toast.success(
      action === 'publish'
        ? t.published
        : action === 'unpublish'
          ? t.unpublished
          : action === 'archive'
            ? t.archived
            : t.restored,
    );
    return null;
  }
  async function editMedia(id: string) {
    const result = await call(
      createApi(fetch).api.admin.media[':id'].$get({
        param: { id },
        query: {},
      }),
    );
    if (result.ok) {
      editingMedia = result.data;
      mediaEdit = true;
    } else error = failure(result.error);
  }
  function requirementClick(event: MouseEvent) {
    const link =
      event.target instanceof Element ? event.target.closest('a') : null;
    if (!link) return;
    const item = missing.find(
      (entry) =>
        entry.mediaId &&
        link.getAttribute('href') === `#${target(entry)}` &&
        entry.field.includes('altText'),
    );
    if (item?.mediaId) {
      event.preventDefault();
      void editMedia(item.mediaId);
    }
  }
  function target(item: Missing) {
    if (item.field === 'contentJson.images.altText' && item.mediaId)
      return imageNodeId('post-content', item.mediaId);
    if (item.field === 'cover.altText' || item.field === 'coverMediaId')
      return 'post-cover';
    return item.field === 'categoryId'
      ? 'post-category'
      : item.field === 'excerpt'
        ? 'post-excerpt'
        : 'post-title';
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
        <div
          onclick={requirementClick}
          onkeydown={() => {}}
          role="presentation"
        >
          <Requirements {missing} {target} />
        </div>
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
        {#if post}<Transitions
            status={post.status}
            kind="post"
            {transition}
            onreload={load}
            changes={`${title}

${excerpt}

${JSON.stringify(content)}`}
            name={title}
            onrequirements={(items) => (missing = items)}
          />{/if}
        <SlugField
          id="post-slug"
          bind:value={slug}
          {title}
          kind="post"
          published={post?.status === 'published'}
        />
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
        <section class="grid gap-sm" aria-labelledby="post-cover-label">
          <h3 id="post-cover-label" class="text-label-md">{t.cover}</h3>
          {#if cover}<img
              src={cover.thumbUrl}
              alt={cover.altText}
              width={cover.width}
              height={cover.height}
              class="w-full"
            />
            <p>{cover.altText}</p>
            <Button variant="outline" onclick={() => editMedia(cover!.id)}>
              {t.editAlt}
            </Button><Button variant="outline" onclick={() => (cover = null)}>
              {t.removeCover}
            </Button>{/if}
          <Button
            id="post-cover"
            variant="outline"
            onclick={() => (picker = true)}
          >
            {cover ? t.changeCover : t.selectCover}
          </Button>
        </section>
        <label class="flex items-center gap-sm">
          <input type="checkbox" bind:checked={featured} />{t.featured}
        </label>
        <details>
          <summary class="min-h-touch-target">{t.seo}</summary>
          <div class="grid gap-md">
            <label class="grid gap-sm">
              {t.seoTitle}<Input bind:value={seoTitle} maxlength={300} />
            </label><label class="grid gap-sm">
              {t.seoDescription}<textarea
                bind:value={seoDescription}
                maxlength={2000}
                class="min-h-touch-target rounded-md border border-rule p-sm"
              ></textarea>
            </label>
          </div>
        </details>
        {#if post?.publishedAt}<label class="grid gap-sm">
            {t.publishedAt}<Input
              type="datetime-local"
              bind:value={publishedAt}
            />
          </label>{/if}
      </aside>
    </div>
  </div>
{/if}

<MediaPicker
  bind:open={picker}
  bind:stale
  userId={page.data.user.id}
  isAdmin={page.data.user.role === 'admin'}
  requireAlt
  onselect={(items) => {
    cover = items[0] ?? null;
  }}
/>
{#if editingMedia}<MediaEdit
    bind:open={mediaEdit}
    item={editingMedia}
    userId={page.data.user.id}
    onupdated={(item, changed) => {
      if (cover?.id === item.id) cover = item;
      editingMedia = item;
      stale = [...stale, ...changed];
      staleVisible = true;
    }}
    onreload={editMedia}
  />{/if}
{#if stale.length && staleVisible}<StaleNotice
    items={stale}
    isAdmin={page.data.user.role === 'admin'}
    onclose={() => (staleVisible = false)}
    onsessionexpired={() => {}}
    onupdated={(items) => (stale = items)}
  />{/if}
