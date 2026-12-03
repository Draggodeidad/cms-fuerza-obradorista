<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { z } from 'zod';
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
  import {
    contentDocumentSchema,
    type ContentDocument,
  } from '@fo/shared/content/schema';
  import { postEditorText as t } from '@fo/shared/ui-text/post-editor';
  import {
    createApi,
    call,
    missingRequirements,
    fieldErrors,
    mediaErrors,
    type ApiFailure,
  } from '$lib/api-client';
  import { editorialText } from '@fo/shared/ui-text/editorial';
  import { utcToLocal, localToUtc } from '$lib/format';
  import Transitions from '$lib/components/admin/editorial/transitions.svelte';
  import Requirements from '$lib/components/admin/editorial/requirements.svelte';
  import SlugField from '$lib/components/admin/editorial/slug-field.svelte';
  import { takePublishMissing } from '$lib/components/admin/posts-list/publish-handoff';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import MediaEdit from '$lib/components/admin/media-picker/media-edit.svelte';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import {
    saveDraft,
    readDraft,
    removeDraft,
    type DraftContent,
  } from '$lib/drafts';
  import { unsavedGuard } from '$lib/drafts/unsaved-guard';
  import ConflictDialog from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import SessionExpiredDialog from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import DestructiveDialog from '$lib/components/admin/dialogs/destructive-dialog.svelte';
  import UnsavedBar from '$lib/components/admin/dialogs/unsaved-bar.svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Editor from '$lib/components/admin/editor/editor.svelte';
  import * as Sheet from '$lib/components/ui/sheet';
  import * as Select from '$lib/components/ui/select';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';

  let { id }: { id?: string | undefined } = $props();
  let post = $state<PostDetail | null>(null);
  let categories = $state<CategoryItem[]>([]);
  let title = $state(''),
    excerpt = $state(''),
    categoryId = $state('cat_noticia');
  type Missing = { field: keyof typeof editorialText.fields; mediaId?: string };
  let coverId = $state<string | null>(null);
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
  let featured = $state(false),
    editorRevision = $state(0);
  let content = $state<ContentDocument>({ type: 'doc', content: [] });
  let valid = $state(true),
    loading = $state(true),
    busy = $state(false),
    error = $state('');
  let baseline = $state('');
  let session = $state(false),
    conflict = $state(false),
    conflictMessage = $state('');
  let errors = $state<Record<string, string>>({}),
    missingMedia = $state<string[]>([]);
  let recovery = $state<DraftContent | null>(null),
    leaveOpen = $state(false),
    deleteOpen = $state(false),
    previewOpen = $state(false);
  let destination: URL | null = null;
  let imageNodeId =
    $state<
      typeof import('$lib/components/admin/editor/node-views').imageNodeId
    >();
  let saveBar = $state<HTMLDivElement>();
  let detailsOpen = $state(false),
    mobile = $state(false);
  function updateSaveBar() {
    const viewport = window.visualViewport;
    if (saveBar)
      saveBar.style.bottom = `${viewport && mobile ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0}px`;
  }
  $effect(() => {
    if (saveBar) updateSaveBar();
  });
  function previewUrl() {
    return post
      ? resolve('/admin/(session)/(sin-marco)/notas/[id]/vista-previa', {
          id: post.id,
        })
      : '';
  }
  async function saveAndPreview() {
    const tab = window.open('', '_blank');
    if ((await save()) && tab) tab.location.href = previewUrl();
    else tab?.close();
  }
  const resourceKey = () => id ?? 'nueva';
  const draft = (): DraftContent => ({
    title,
    excerpt,
    categoryId,
    slug,
    contentJson: JSON.stringify(content),
    coverMediaId: coverId,
    isFeatured: featured,
    seoTitle,
    seoDescription,
    publishedAt,
  });
  unsavedGuard(
    () => !loading && dirty,
    (url) => {
      destination = url;
      leaveOpen = true;
    },
  );
  function handleFailure(f: ApiFailure) {
    if (f.kind === 'session-expired') {
      session = true;
      return;
    }
    if (f.kind === 'api') {
      if (f.code === 'EDIT_CONFLICT') {
        conflictMessage = f.message;
        conflict = true;
        return;
      }
      errors = fieldErrors(f.details, f.message);
      missingMedia = mediaErrors(f.details);
      if (f.code === 'SLUG_TAKEN') errors.slug = f.message;
      void tick().then(() => {
        const key = Object.keys(errors)[0];
        const fieldTargets: Record<string, string> = {
          title: 'post-title',
          excerpt: 'post-excerpt',
          slug: 'post-slug',
          categoryId: 'post-category',
          coverMediaId: 'post-cover',
          isFeatured: 'post-featured',
          seoTitle: 'post-seoTitle',
          seoDescription: 'post-seoDescription',
          publishedAt: 'post-publishedAt',
          contentJson: 'post-content',
        };
        const root = key?.split('.')[0] ?? '';
        const targetId =
          fieldTargets[root] ??
          (missingMedia[0]
            ? coverId === missingMedia[0]
              ? 'post-cover'
              : (imageNodeId?.('post-content', missingMedia[0]) ??
                'post-content')
            : '');
        if (targetId) {
          if (
            mobile &&
            [
              'post-category',
              'post-cover',
              'post-slug',
              'post-seoTitle',
              'post-seoDescription',
              'post-publishedAt',
              'post-featured',
            ].includes(targetId)
          ) {
            detailsOpen = true;
            void tick().then(() => document.getElementById(targetId)?.focus());
          } else document.getElementById(targetId)?.focus();
        }
      });
    }
    error = failure(f);
  }
  async function recover() {
    const schema = z.object({
      title: z.string(),
      excerpt: z.string(),
      categoryId: z.string(),
      slug: z.string(),
      contentJson: z.string(),
      coverMediaId: z.string().nullable(),
      isFeatured: z.boolean(),
      seoTitle: z.string(),
      seoDescription: z.string(),
      publishedAt: z.string(),
    });
    const parsed = schema.safeParse(recovery);
    if (!parsed.success) {
      recovery = null;
      return;
    }
    let value: unknown;
    try {
      value = JSON.parse(parsed.data.contentJson);
    } catch {
      recovery = null;
      return;
    }
    const doc = contentDocumentSchema.safeParse(value);
    if (!doc.success) {
      recovery = null;
      return;
    }
    const saved = parsed.data;
    title = saved.title;
    excerpt = saved.excerpt;
    categoryId = saved.categoryId;
    slug = saved.slug;
    content = doc.data;
    featured = saved.isFeatured;
    seoTitle = saved.seoTitle;
    seoDescription = saved.seoDescription;
    publishedAt = saved.publishedAt;
    coverId = saved.coverMediaId;
    if (saved.coverMediaId) {
      const result = await call(
        createApi(fetch).api.admin.media[':id'].$get({
          param: { id: saved.coverMediaId },
          query: {},
        }),
      );
      if (result.ok) cover = result.data;
      else {
        cover = null;
        missingMedia = [saved.coverMediaId];
      }
    } else cover = null;
    recovery = null;
  }
  async function remove() {
    if (!post) return;
    const result = await call(
      createApi(fetch).api.admin.posts[':id'].$delete({
        param: { id: post.id },
        query: {},
      }),
    );
    if (!result.ok) {
      handleFailure(result.error);
      return;
    }
    removeDraft(page.data.user.id, resourceKey());
    baseline = JSON.stringify(values());
    toast.success(t.deleted);
    await goto(resolve('/admin/(session)/(panel)/(gated)/notas'));
  }

  const values = (): CreatePostInput => ({
    title,
    excerpt,
    categoryId,
    contentJson: content,
    ...(slug || post ? { slug } : {}),
    coverMediaId: coverId,
    isFeatured: featured,
    seoTitle: seoTitle || null,
    seoDescription: seoDescription || null,
  });
  let bodyError = $derived(
    Object.entries(errors).find(([key]) =>
      key.startsWith('contentJson'),
    )?.[1] ?? '',
  );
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
    coverId = value.coverMediaId;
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
    void import('$lib/components/admin/editor/node-views').then((module) => {
      imageNodeId = module.imageNodeId;
    });
    const mq = window.matchMedia('(max-width: 1023px)');
    const updateMobile = () => {
      mobile = mq.matches;
      if (!mobile) detailsOpen = false;
    };
    updateMobile();
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', updateSaveBar);
    viewport?.addEventListener('scroll', updateSaveBar);
    mq.addEventListener('change', updateMobile);
    void load().then(() => {
      recovery = readDraft(page.data.user.id, resourceKey());
    });
    const timer = window.setInterval(() => {
      if (!loading && dirty)
        saveDraft(page.data.user.id, resourceKey(), draft());
    }, 3000);
    return () => {
      window.clearInterval(timer);
      mq.removeEventListener('change', updateMobile);
      viewport?.removeEventListener('resize', updateSaveBar);
      viewport?.removeEventListener('scroll', updateSaveBar);
    };
  });
  async function save({ silent = false }: { silent?: boolean } = {}) {
    if (busy || !valid) return false;
    busy = true;
    error = '';
    errors = {};
    missingMedia = [];
    const api = createApi(fetch);
    let success = false;
    if (!post) {
      const result = await call(
        api.api.admin.posts.$post({ json: values(), query: {} }),
      );
      if (result.ok) {
        apply(result.data);
        success = true;
        removeDraft(page.data.user.id, resourceKey());
        if (!silent) toast.success(t.created);
        await goto(
          resolve('/admin/(session)/(panel)/(gated)/notas/[id]', {
            id: result.data.id,
          }),
        );
      } else handleFailure(result.error);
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
      if (post.publishedAt && !publishedAt) {
        errors.publishedAt = t.invalidDate;
        error = t.invalidDate;
        busy = false;
        return false;
      }
      if (
        publishedAt &&
        post.publishedAt &&
        publishedAt !== utcToLocal(post.publishedAt)
      )
        try {
          changes.publishedAt = localToUtc(publishedAt);
        } catch {
          errors.publishedAt = t.invalidDate;
          error = t.invalidDate;
          busy = false;
          return false;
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
        success = true;
        removeDraft(page.data.user.id, resourceKey());
        if (!silent) toast.success(t.updated);
      } else handleFailure(result.error);
    }
    busy = false;
    return success;
  }
  async function transition(action: PostTransition) {
    if (!post) return { code: 'NOT_FOUND', message: t.genericError };
    if (dirty && !(await save({ silent: true })))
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
      handleFailure(result.error);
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
    } else handleFailure(result.error);
  }
  $effect(() => {
    const ids = missingMedia;
    void tick().then(() => {
      document
        .querySelectorAll<HTMLElement>('[data-editor-media-id]')
        .forEach((node) => {
          node.classList.toggle(
            'post-missing-media',
            ids.includes(node.dataset.editorMediaId ?? ''),
          );
        });
    });
  });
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
    if (mobile && link.getAttribute('href') === '#post-category') {
      event.preventDefault();
      detailsOpen = true;
      void tick().then(() => document.getElementById('post-category')?.focus());
    }
    if (
      mobile &&
      link.getAttribute('href') === '#post-cover' &&
      !item?.mediaId
    ) {
      event.preventDefault();
      detailsOpen = true;
      void tick().then(() => document.getElementById('post-cover')?.focus());
    }
    if (item?.mediaId) {
      event.preventDefault();
      void editMedia(item.mediaId);
    }
  }
  function target(item: Missing) {
    if (item.field === 'contentJson.images.altText' && item.mediaId)
      return imageNodeId?.('post-content', item.mediaId) ?? 'post-content';
    if (item.field === 'cover.altText' || item.field === 'coverMediaId')
      return 'post-cover';
    return item.field === 'categoryId'
      ? 'post-category'
      : item.field === 'excerpt'
        ? 'post-excerpt'
        : 'post-title';
  }
</script>

{#snippet details()}
  {#if post}<Button
      variant="outline"
      href={previewUrl()}
      target="_blank"
      rel="noopener noreferrer"
      onclick={(event) => {
        if (dirty) {
          event.preventDefault();
          previewOpen = true;
        }
      }}
    >
      {t.preview}
    </Button><Transitions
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
    error={errors.slug ?? ''}
  />
  <div class="grid gap-sm">
    <label for="post-category" class="text-label-md">{t.category}</label>
    <Select.Root type="single" bind:value={categoryId}>
      <Select.Trigger
        id="post-category"
        class="w-full"
        aria-invalid={!!errors.categoryId}
        aria-describedby={errors.categoryId ? 'post-category-error' : undefined}
      >
        {categories.find((category) => category.id === categoryId)?.name ?? ''}
      </Select.Trigger>
      <Select.Content>
        {#each categories as category (category.id)}<Select.Item
            value={category.id}
            label={category.name}
          />{/each}
      </Select.Content>
    </Select.Root>
    {#if errors.categoryId}<span
        id="post-category-error"
        class="flex items-center gap-sm text-error"
      >
        <CircleAlert aria-hidden="true" />{errors.categoryId}
      </span>{/if}
  </div>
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
      </Button><Button
        variant="outline"
        onclick={() => {
          cover = null;
          coverId = null;
        }}
      >
        {t.removeCover}
      </Button>{/if}
    <Button
      aria-invalid={missingMedia.includes(coverId ?? '')}
      aria-describedby={missingMedia.includes(coverId ?? '')
        ? 'post-cover-error'
        : undefined}
      class={missingMedia.includes(coverId ?? '') ? 'border-error' : ''}
      id="post-cover"
      variant="outline"
      onclick={() => (picker = true)}
    >
      {cover ? t.changeCover : t.selectCover}
    </Button>
    {#if missingMedia.includes(coverId ?? '')}<p
        id="post-cover-error"
        class="flex items-center gap-sm text-error"
      >
        <CircleAlert aria-hidden="true" />{t.missingCover}
      </p>{/if}
  </section>
  <label class="flex items-center gap-sm">
    <input
      id="post-featured"
      type="checkbox"
      bind:checked={featured}
    />{t.featured}
  </label>
  <details open={!!(errors.seoTitle || errors.seoDescription)}>
    <summary class="min-h-touch-target">{t.seo}</summary>
    <div class="grid gap-md">
      <label class="grid gap-sm">
        {t.seoTitle}<Input
          id="post-seoTitle"
          bind:value={seoTitle}
          maxlength={300}
          aria-invalid={!!errors.seoTitle}
          aria-describedby={errors.seoTitle ? 'post-seoTitle-error' : undefined}
        />{#if errors.seoTitle}<span
            id="post-seoTitle-error"
            class="flex items-center gap-sm text-error"
          >
            <CircleAlert aria-hidden="true" />{errors.seoTitle}
          </span>{/if}
      </label><label class="grid gap-sm">
        {t.seoDescription}<textarea
          id="post-seoDescription"
          aria-invalid={!!errors.seoDescription}
          aria-describedby={errors.seoDescription
            ? 'post-seoDescription-error'
            : undefined}
          bind:value={seoDescription}
          maxlength={2000}
          class="min-h-touch-target rounded-md border border-rule p-sm"
        ></textarea>{#if errors.seoDescription}<span
            id="post-seoDescription-error"
            class="flex items-center gap-sm text-error"
          >
            <CircleAlert aria-hidden="true" />{errors.seoDescription}
          </span>{/if}
      </label>
    </div>
  </details>
  {#if post && page.data.user.role === 'admin'}<Button
      variant="destructive"
      onclick={() => (deleteOpen = true)}
    >
      {t.delete}
    </Button>{/if}
  {#if post?.publishedAt}<label class="grid gap-sm">
      {t.publishedAt}<Input
        id="post-publishedAt"
        type="datetime-local"
        bind:value={publishedAt}
        aria-invalid={!!errors.publishedAt}
        aria-describedby={errors.publishedAt
          ? 'post-publishedAt-error'
          : undefined}
      />{#if errors.publishedAt}<span
          id="post-publishedAt-error"
          class="flex items-center gap-sm text-error"
        >
          <CircleAlert aria-hidden="true" />{errors.publishedAt}
        </span>{/if}
    </label>{/if}
{/snippet}

{#if loading}
  <p role="status">{t.loading}</p>
{:else if error && id && !post}
  <div role="alert" class="flex items-center gap-sm text-error">
    <CircleAlert aria-hidden="true" />{error || t.loadError}
  </div>
  <Button onclick={load}>{t.retry}</Button>
  <a href={resolve('/admin/(session)/(panel)/(gated)/notas')}>{t.back}</a>
{:else}
  <div class="post-editor grid gap-lg pb-4xl lg:pb-0">
    <header class="flex flex-wrap items-center justify-between gap-md">
      <h1 class="text-ui-title">{post ? t.editTitle : t.newTitle}</h1>
      <div class="hidden items-center gap-md lg:flex">
        <span role="status">
          {busy ? t.saving : dirty ? t.unsaved : t.saved}
        </span><Button disabled={busy || !valid} onclick={() => void save()}>
          {t.save}
        </Button>
      </div>
    </header>
    <UnsavedBar {dirty} />
    {#if recovery}<div
        class="grid gap-sm rounded-md border border-warning bg-warning-soft p-md"
      >
        <p>{t.recoverHelp}</p>
        <div class="flex flex-wrap gap-sm">
          <Button onclick={recover}>{t.recover}</Button><Button
            variant="outline"
            onclick={() => {
              removeDraft(page.data.user.id, resourceKey());
              recovery = null;
            }}
          >
            {t.discard}
          </Button>
        </div>
      </div>{/if}
    {#if error}<p role="alert" class="flex items-center gap-sm text-error">
        <CircleAlert aria-hidden="true" />{error}
      </p>{/if}
    {#if missingMedia.length}<p
        role="alert"
        class="flex items-center gap-sm text-error"
      >
        <CircleAlert aria-hidden="true" />{t.missingImages}
      </p>{/if}
    <div class="flex flex-wrap gap-sm lg:hidden">
      <Button variant="outline" onclick={() => (detailsOpen = true)}>
        {t.details}
      </Button>{#if post}<Button
          variant="outline"
          href={previewUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onclick={(event) => {
            if (dirty) {
              event.preventDefault();
              previewOpen = true;
            }
          }}
        >
          {t.preview}
        </Button>{/if}
    </div>
    <div class="grid gap-lg lg:grid-cols-2" inert={busy}>
      <div class="grid min-w-0 content-start gap-lg">
        <div
          onclick={requirementClick}
          onkeydown={() => {}}
          role="presentation"
        >
          <Requirements {missing} {target} />
        </div>
        <label class="grid gap-sm" for="post-title">
          {t.title}<Input
            id="post-title"
            bind:value={title}
            maxlength={300}
            class="text-ui-title"
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'post-title-error' : undefined}
          />{#if errors.title}<span id="post-title-error" class="text-error">
              <CircleAlert aria-hidden="true" />{errors.title}
            </span>{/if}
        </label>
        <div class="grid gap-sm">
          <label for="post-excerpt">{t.excerpt}</label>
          <textarea
            id="post-excerpt"
            bind:value={excerpt}
            maxlength={2000}
            aria-invalid={!!errors.excerpt}
            aria-describedby={errors.excerpt
              ? 'post-excerpt-count post-excerpt-error'
              : 'post-excerpt-count'}
            class="min-h-touch-target w-full rounded-md border border-rule p-md"
          ></textarea>
          <span id="post-excerpt-count" class="text-body-sm text-muted">
            {excerpt.length} / 2000
          </span>
          {#if errors.excerpt}<span id="post-excerpt-error" class="text-error">
              <CircleAlert aria-hidden="true" />{errors.excerpt}
            </span>{/if}
        </div>
        {#key editorRevision}<Editor
            id="post-content"
            label={t.body}
            describedby="post-content-error"
            userId={page.data.user.id}
            isAdmin={page.data.user.role === 'admin'}
            bind:value={content}
            bind:valid
            bind:stale
          />{/key}
        <p
          id="post-content-error"
          aria-live="polite"
          class="flex items-center gap-sm text-error"
        >
          {#if bodyError}<CircleAlert aria-hidden="true" />{bodyError}{/if}
        </p>
      </div>
      {#if !mobile}<aside
          class="hidden min-w-0 content-start gap-md rounded-md border border-rule bg-surface p-md lg:grid"
        >
          <h2 class="text-ui-section">{t.details}</h2>
          {@render details()}
        </aside>{/if}
    </div>
    <div
      bind:this={saveBar}
      class="save-bar fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-sm border-t border-rule bg-surface p-md lg:hidden"
    >
      <span role="status">
        {busy ? t.saving : dirty ? t.unsaved : t.saved}
      </span><Button disabled={busy || !valid} onclick={() => void save()}>
        {t.save}
      </Button>
    </div>
  </div>
{/if}
<Sheet.Root bind:open={detailsOpen}>
  <Sheet.Content side="bottom" class="max-h-screen overflow-y-auto">
    <Sheet.Header>
      <Sheet.Title>{t.details}</Sheet.Title><Sheet.Description>
        {t.detailsHelp}
      </Sheet.Description>
    </Sheet.Header><Sheet.Body>
      <div class="grid gap-md">{@render details()}</div>
    </Sheet.Body>
  </Sheet.Content>
</Sheet.Root>
<MediaPicker
  bind:open={picker}
  bind:stale
  userId={page.data.user.id}
  isAdmin={page.data.user.role === 'admin'}
  requireAlt
  onselect={(items) => {
    cover = items[0] ?? null;
    coverId = cover?.id ?? null;
  }}
/>
{#if editingMedia}<MediaEdit
    bind:open={mediaEdit}
    item={editingMedia}
    userId={page.data.user.id}
    onupdated={(item, changed) => {
      if (cover?.id === item.id) cover = item;
      editingMedia = item;
      editorRevision++;
      stale = [...stale, ...changed];
      staleVisible = true;
    }}
    onreload={editMedia}
  />{/if}
{#if stale.length && staleVisible}<StaleNotice
    items={stale}
    isAdmin={page.data.user.role === 'admin'}
    onclose={() => (staleVisible = false)}
    onsessionexpired={() => (session = true)}
    onupdated={(items) =>
      (stale = stale.filter(
        (entry) =>
          !items.some(
            (item) => item.type === entry.type && item.id === entry.id,
          ),
      ))}
  />{/if}

<ConflictDialog
  bind:open={conflict}
  message={conflictMessage}
  changes={`${title}\n\n${excerpt}\n\n${JSON.stringify(content)}`}
  onreload={() => {
    removeDraft(page.data.user.id, resourceKey());
    void load();
  }}
/>
<SessionExpiredDialog
  bind:open={session}
  userId={page.data.user.id}
  resourceKey={resourceKey()}
  value={draft()}
/>
<ConfirmDialog
  bind:open={leaveOpen}
  title={t.leaveTitle}
  description={t.leaveHelp}
  confirmLabel={t.leave}
  onconfirm={() => {
    if (destination) {
      baseline = JSON.stringify(values());
      publishedAt = post?.publishedAt ? utcToLocal(post.publishedAt) : '';
      // eslint-disable-next-line svelte/no-navigation-without-resolve
      void goto(destination);
    }
  }}
/>
<DestructiveDialog
  bind:open={deleteOpen}
  title={t.delete}
  description={t.deleteHelp}
  name={title}
  confirmLabel={t.delete}
  onconfirm={() => void remove()}
/>

<ConfirmDialog
  bind:open={previewOpen}
  title={t.previewTitle}
  description={t.previewHelp}
  confirmLabel={t.previewSave}
  onconfirm={() => void saveAndPreview()}
/>

<style>
  :global(.post-missing-media) {
    outline: 2px solid var(--color-error);
  }
  @media (max-width: 767px) {
    :global([data-sonner-toaster][data-y-position='bottom']) {
      bottom: var(--spacing-4xl) !important;
    }
    .post-editor :global(.toolbar-visible .editor-toolbar) {
      transform: translateY(
        calc(
          -1 *
            (
              var(--spacing-touch-target) + 2 * var(--spacing-md) +
                var(--spacing-xs)
            )
        )
      );
    }
  }
</style>
