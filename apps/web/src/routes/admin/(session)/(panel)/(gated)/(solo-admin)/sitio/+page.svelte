<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { superForm, type SuperForm } from 'sveltekit-superforms';
  import { zod4Client } from 'sveltekit-superforms/adapters';
  import { SvelteURL } from 'svelte/reactivity';
  import { goto, replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import type { ContentDocument } from '@fo/shared/content/schema';
  import { contentDocumentSchema } from '@fo/shared/content/schema';
  import {
    updateSettingsSchema,
    type SiteSettingsDetail,
  } from '@fo/shared/schemas/settings';
  import type { MediaItem } from '@fo/shared/dto';
  import type { StaleContent } from '@fo/shared/schemas/media';
  import { settingsText as t } from '@fo/shared/ui-text/settings';
  import { call, createApi, fieldErrors, mediaErrors } from '$lib/api-client';
  import { readDraft, saveDraft, removeDraft, watchDraft } from '$lib/drafts';
  import { unsavedGuard } from '$lib/drafts/unsaved-guard';
  import { dialogsText } from '@fo/shared/ui-text/dialogs';
  import ConfirmDialog from '$lib/components/admin/dialogs/confirm-dialog.svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { Button } from '$lib/components/ui/button';
  import * as Tabs from '$lib/components/ui/tabs';
  import * as Select from '$lib/components/ui/select';
  import { toast } from '$lib/components/admin/toaster';
  import TextField from '$lib/components/admin/settings/text-field.svelte';
  import ImageField from '$lib/components/admin/settings/image-field.svelte';
  import Categories from '$lib/components/admin/categories/categories.svelte';
  import MediaPicker from '$lib/components/admin/media-picker/media-picker.svelte';
  import StaleNotice from '$lib/components/admin/media-picker/stale-notice.svelte';
  import UnsavedBar from '$lib/components/admin/dialogs/unsaved-bar.svelte';
  import ConflictDialog from '$lib/components/admin/dialogs/conflict-dialog.svelte';
  import SessionExpiredDialog from '$lib/components/admin/dialogs/session-expired-dialog.svelte';
  import ErrorNotice from '$lib/components/admin/base/error-notice.svelte';

  type Tab = keyof typeof t.tabs;
  const tabs = Object.keys(t.tabs) as Tab[];
  const tabFor = (path: string): Tab =>
    path.startsWith('hero.') || path === 'siteName' || path === 'tagline'
      ? 'portada'
      : path.startsWith('about.')
        ? 'quienes'
        : path.startsWith('contact.')
          ? 'contacto'
          : path.startsWith('privacy.')
            ? 'privacidad'
            : 'seo';
  let tab = $state<Tab>('portada');
  let detail = $state<SiteSettingsDetail | null>(null);
  let siteName = $state(''),
    tagline = $state(''),
    heroTitle = $state(''),
    heroSubtitle = $state(''),
    ctaLabel = $state(''),
    ctaUrl = $state('');
  let aboutTitle = $state(''),
    email = $state(''),
    phone = $state(''),
    address = $state(''),
    mapUrl = $state(''),
    seoTitle = $state(''),
    seoDescription = $state('');
  let aboutContent = $state<ContentDocument>({ type: 'doc', content: [] }),
    privacyContent = $state<ContentDocument>({ type: 'doc', content: [] });
  let heroMedia = $state<MediaItem | null>(null),
    aboutMedia = $state<MediaItem | null>(null),
    ogMedia = $state<MediaItem | null>(null);
  let aboutValid = $state(true),
    privacyValid = $state(true);
  let loading = $state(true),
    busy = $state(false),
    error = $state(''),
    requestId = $state('');
  let errors = $state<Record<string, string>>({}),
    missingMedia = $state<string[]>([]);
  let baseline = $state(''),
    categoryDirty = $state(false),
    conflict = $state(false),
    conflictMessage = $state(''),
    session = $state(false),
    leaveOpen = $state(false);
  let destination: URL | null = null;
  let leaveAllowed = false;
  let recovery = $state<{
    about: string;
    privacy: string;
    savedAt: number;
  } | null>(null);
  let picker = $state(false),
    pickerTarget = $state<'hero' | 'about' | 'seo'>('hero'),
    stale = $state<StaleContent[]>([]),
    showStale = $state(true);
  let Editor = $state<
    typeof import('$lib/components/admin/editor/editor.svelte').default | null
  >(null);
  let visitedAbout = $state(false),
    visitedPrivacy = $state(false),
    visitedCategories = $state(false);
  const resource = 'site-settings-texts';
  const draft = () => ({
    about: JSON.stringify(aboutContent),
    privacy: JSON.stringify(privacyContent),
    savedAt: Date.now(),
  });
  const nullable = (s: string) => s.trim() || null;
  const values = () => ({
    siteName: siteName.trim(),
    tagline: tagline.trim(),
    hero: {
      title: heroTitle.trim(),
      subtitle: heroSubtitle.trim(),
      mediaId: heroMedia?.id ?? null,
      ctaLabel: nullable(ctaLabel),
      ctaUrl: nullable(ctaUrl),
    },
    about: {
      title: aboutTitle.trim(),
      contentJson: aboutContent,
      mediaId: aboutMedia?.id ?? null,
    },
    contact: {
      email: nullable(email),
      phone: nullable(phone),
      address: nullable(address),
      mapUrl: nullable(mapUrl),
    },
    privacy: { contentJson: privacyContent },
    seo: {
      title: seoTitle.trim(),
      description: seoDescription.trim(),
      ogMediaId: ogMedia?.id ?? null,
    },
    updatedAt: detail?.updatedAt ?? '',
  });
  const siteForm = superForm(values(), {
    SPA: true,
    validators: zod4Client(updateSettingsSchema),
    dataType: 'json',
  });
  const { form: siteData } = siteForm;
  const fieldsForm = siteForm as unknown as SuperForm<Record<string, unknown>>;
  $effect(() => {
    $siteData = values();
  });
  let dirty = $derived(!!detail && JSON.stringify(values()) !== baseline);
  function tabChanged(item: Tab): boolean {
    if (!baseline) return false;
    const original = JSON.parse(baseline) as ReturnType<typeof values>;
    const current = values();
    if (item === 'categorias') return categoryDirty;
    if (item === 'portada')
      return (
        JSON.stringify([original.siteName, original.tagline, original.hero]) !==
        JSON.stringify([current.siteName, current.tagline, current.hero])
      );
    const section =
      item === 'quienes'
        ? 'about'
        : item === 'contacto'
          ? 'contact'
          : item === 'privacidad'
            ? 'privacy'
            : 'seo';
    return (
      JSON.stringify(original[section]) !== JSON.stringify(current[section])
    );
  }
  function markMissingImages(ids: string[]) {
    for (const image of document.querySelectorAll<HTMLElement>(
      '[data-editor-media-id]',
    )) {
      const invalid = ids.includes(image.dataset.editorMediaId ?? '');
      image.classList.toggle('ring-2', invalid);
      image.classList.toggle('ring-error', invalid);
    }
  }
  $effect(() => {
    const ids = missingMedia;
    void tick().then(() => markMissingImages(ids));
  });
  function editorError(path: string): string {
    return (
      Object.entries(errors).find(
        ([key]) => key === path || key.startsWith(path + '.'),
      )?.[1] ?? ''
    );
  }
  function tabHasError(item: Tab): boolean {
    if (Object.keys(errors).some((key) => tabFor(key) === item)) return true;
    return (
      (item === 'portada' &&
        !!heroMedia &&
        missingMedia.includes(heroMedia.id)) ||
      (item === 'quienes' &&
        ((!!aboutMedia && missingMedia.includes(aboutMedia.id)) ||
          missingMedia.some((id) =>
            JSON.stringify(aboutContent).includes(id),
          ))) ||
      (item === 'privacidad' &&
        missingMedia.some((id) =>
          JSON.stringify(privacyContent).includes(id),
        )) ||
      (item === 'seo' && !!ogMedia && missingMedia.includes(ogMedia.id))
    );
  }
  function apply(data: SiteSettingsDetail) {
    detail = data;
    siteName = data.siteName;
    tagline = data.tagline;
    heroTitle = data.hero.title;
    heroSubtitle = data.hero.subtitle;
    ctaLabel = data.hero.ctaLabel ?? '';
    ctaUrl = data.hero.ctaUrl ?? '';
    heroMedia = data.hero.media;
    aboutTitle = data.about.title;
    aboutContent = data.about.contentJson;
    aboutMedia = data.about.media;
    email = data.contact.email ?? '';
    phone = data.contact.phone ?? '';
    address = data.contact.address ?? '';
    mapUrl = data.contact.mapUrl ?? '';
    privacyContent = data.privacy.contentJson;
    seoTitle = data.seo.title;
    seoDescription = data.seo.description;
    ogMedia = data.seo.ogMedia;
    baseline = JSON.stringify(values());
  }
  function switchTab(value: string) {
    if (!tabs.includes(value as Tab)) return;
    tab = value as Tab;
    const url = new SvelteURL(window.location.href);
    url.searchParams.set('tab', tab);
    url.pathname = resolve(
      '/admin/(session)/(panel)/(gated)/(solo-admin)/sitio',
    );
    // La ruta ya se resolvió; se conserva la query actual.
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    replaceState(url, page.state);
    if (tab === 'categorias') visitedCategories = true;
    if (tab === 'quienes') visitedAbout = true;
    if (tab === 'privacidad') visitedPrivacy = true;
    if ((visitedAbout || visitedPrivacy) && !Editor)
      void import('$lib/components/admin/editor/editor.svelte').then(
        (module) => {
          Editor = module.default;
        },
      );
  }
  let loadSequence = 0;
  async function load() {
    const sequence = ++loadSequence;
    const before = detail ? JSON.stringify(values()) : null;
    let responseId = '';
    loading = true;
    error = '';
    requestId = '';
    const fetchWithId: typeof fetch = async (...args) => {
      const result = await fetch(...args);
      responseId = result.headers.get('x-request-id') ?? '';
      return result;
    };
    const response = await call(
      createApi(fetchWithId).api.admin.settings.$get({ query: {} }),
    );
    if (sequence !== loadSequence) return;
    loading = false;
    if (before !== null && JSON.stringify(values()) !== before) return;
    requestId = responseId;
    if (!response.ok) {
      if (response.error.kind === 'session-expired') session = true;
      error =
        response.error.kind === 'api' && response.error.code === 'NOT_FOUND'
          ? t.missing
          : response.error.kind === 'api'
            ? response.error.message
            : t.failure;
      return;
    }
    apply(response.data);
    const stored = readDraft<{
      about: string;
      privacy: string;
      savedAt: number;
    }>(page.data.user.id, resource);
    if (stored && stored.savedAt > Date.parse(response.data.updatedAt))
      recovery = stored;
  }
  function recover() {
    if (!recovery) return;
    try {
      const a = contentDocumentSchema.safeParse(JSON.parse(recovery.about));
      const p = contentDocumentSchema.safeParse(JSON.parse(recovery.privacy));
      if (a.success) aboutContent = a.data;
      if (p.success) privacyContent = p.data;
    } catch {
      /* Ignore malformed local data. */
    }
    recovery = null;
  }
  function discard() {
    removeDraft(page.data.user.id, resource);
    recovery = null;
  }
  async function save() {
    if (!detail || busy) return;
    busy = true;
    errors = {};
    missingMedia = [];
    $siteData = values();
    const validation = await siteForm.validateForm({
      update: true,
      focusOnError: false,
    });
    const parsed = updateSettingsSchema.safeParse(values());
    if (!validation.valid || !parsed.success || !aboutValid || !privacyValid) {
      if (!parsed.success)
        for (const issue of parsed.error.issues) {
          const path = issue.path.join('.');
          errors[path] =
            path === 'hero.ctaUrl'
              ? t.invalidCtaUrl
              : path === 'contact.mapUrl'
                ? t.invalidMapUrl
                : path === 'contact.email'
                  ? t.invalidEmail
                  : t.invalidField;
        }
      if (!aboutValid) errors['about.contentJson'] = t.invalid;
      if (!privacyValid) errors['privacy.contentJson'] = t.invalid;
      busy = false;
      await focusError();
      return;
    }
    error = '';
    requestId = '';
    ++loadSequence;
    const fetchWithId: typeof fetch = async (...args) => {
      const result = await fetch(...args);
      requestId = result.headers.get('x-request-id') ?? '';
      return result;
    };
    const response = await call(
      createApi(fetchWithId).api.admin.settings.$put({
        query: {},
        json: validation.data,
      }),
    );
    busy = false;
    if (response.ok) {
      apply(response.data);
      discard();
      toast.success(t.saved);
      return;
    }
    if (response.error.kind === 'session-expired') {
      session = true;
      return;
    }
    if (response.error.kind === 'api') {
      if (response.error.code === 'EDIT_CONFLICT') {
        conflictMessage = requestId
          ? `${response.error.message} (${t.requestId}: ${requestId})`
          : response.error.message;
        conflict = true;
        return;
      }
      if (response.error.code === 'VALIDATION_ERROR') {
        errors = fieldErrors(response.error.details, response.error.message);
        missingMedia = mediaErrors(response.error.details);
        error = missingMedia.length ? t.mediaMissing : response.error.message;
        await focusError();
        return;
      }
      error =
        response.error.code === 'NOT_FOUND'
          ? t.missing
          : response.error.message;
    } else error = t.failure;
  }
  async function focusError() {
    const keys = Object.keys(errors);
    let key = tabs.flatMap((item) =>
      keys.filter((path) => tabFor(path) === item),
    )[0];
    if (key?.startsWith('about.contentJson.')) key = 'about.contentJson';
    if (key?.startsWith('privacy.contentJson.')) key = 'privacy.contentJson';
    if (!key && missingMedia.length)
      key =
        heroMedia && missingMedia.includes(heroMedia.id)
          ? 'hero.mediaId'
          : aboutMedia && missingMedia.includes(aboutMedia.id)
            ? 'about.mediaId'
            : ogMedia && missingMedia.includes(ogMedia.id)
              ? 'seo.ogMediaId'
              : JSON.stringify(privacyContent).includes(missingMedia[0] ?? '')
                ? 'privacy.contentJson'
                : 'about.contentJson';
    if (!key) return;
    switchTab(tabFor(key));
    if (key.endsWith('contentJson') && !Editor) {
      Editor = (await import('$lib/components/admin/editor/editor.svelte'))
        .default;
    }
    await tick();
    if (key.endsWith('contentJson') && missingMedia.length) {
      const { imageNodeId } =
        await import('$lib/components/admin/editor/node-views');
      const imageId = imageNodeId('settings-' + key, missingMedia[0] ?? '');
      if (!document.getElementById(imageId))
        await new Promise<void>((resolve) => {
          const observer = new MutationObserver(() => {
            if (document.getElementById(imageId)) {
              observer.disconnect();
              clearTimeout(timeout);
              resolve();
            }
          });
          const timeout = setTimeout(() => {
            observer.disconnect();
            resolve();
          }, 2000);
          observer.observe(document.body, { childList: true, subtree: true });
        });
      const image = document.getElementById(imageId);
      image?.classList.add('ring-2', 'ring-error');
      image?.scrollIntoView({ block: 'center' });
    }
    const element = document.getElementById('settings-' + key);
    (element?.querySelector<HTMLElement>('button') ?? element)?.focus();
  }
  unsavedGuard(
    () => !leaveAllowed && (dirty || categoryDirty),
    (url) => {
      destination = url;
      leaveOpen = true;
    },
  );
  onMount(() => {
    switchTab(
      new URL(window.location.href).searchParams.get('tab') ?? 'portada',
    );
    void load();
    const observer = new MutationObserver(() => {
      if (missingMedia.length) markMissingImages(missingMedia);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setInterval(() => {
      if (dirty && !recovery) saveDraft(page.data.user.id, resource, draft());
    }, 3000);
    const unwatch = watchDraft(page.data.user.id, resource, () => {
      const saved = readDraft<{
        about: string;
        privacy: string;
        savedAt: number;
      }>(page.data.user.id, resource);
      if (saved && detail && saved.savedAt > Date.parse(detail.updatedAt))
        recovery = saved;
    });
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      unwatch();
    };
  });
</script>

<h1 class="text-ui-title">{t.title}</h1>
<p class="mt-sm text-body-md text-muted">{t.description}</p>
{#if loading}<p role="status" class="mt-lg">{t.loading}</p>
{:else if !detail}<div class="mt-lg">
    <ErrorNotice message={error} onRetry={load} />{#if requestId}<p
        class="text-body-sm"
      >
        {t.requestId}: {requestId}
      </p>{/if}
  </div>
{:else}
  <div class="mt-lg grid min-w-0 gap-lg pb-3xl">
    {#if recovery}<div
        class="flex flex-wrap items-center gap-sm rounded-md border border-warning bg-warning-soft p-md"
      >
        <p>{t.recovery}</p>
        <Button variant="outline" onclick={recover}>{t.recover}</Button><Button
          variant="ghost"
          onclick={discard}
        >
          {t.discard}
        </Button>
      </div>{/if}
    <div class="min-h-touch-target">
      {#if error}<p role="alert" class="flex items-start gap-sm text-error">
          <CircleAlert
            aria-hidden="true"
            class="shrink-0"
          />{error}{#if requestId}
            ({t.requestId}: {requestId}){/if}
        </p>{:else if tab !== 'categorias'}<UnsavedBar {dirty} />{/if}
    </div>
    <div class="grid min-w-0 gap-sm sm:hidden">
      <span class="text-label-md">{t.tabLabel}</span>
      <Select.Root type="single" value={tab} onValueChange={switchTab}>
        <Select.Trigger class="w-full min-w-0" aria-label={t.tabLabel}>
          <span class="min-w-0 truncate">
            {t.tabs[tab]}{tabHasError(tab) ? ` — ${t.invalid}` : ''}{tabChanged(
              tab,
            )
              ? ` — ${t.changed}`
              : ''}
          </span>
        </Select.Trigger>
        <Select.Content>
          {#each tabs as item (item)}<Select.Item
              value={item}
              label={`${t.tabs[item]}${tabHasError(item) ? ` — ${t.invalid}` : ''}${tabChanged(item) ? ` — ${t.changed}` : ''}`}
            />{/each}
        </Select.Content>
      </Select.Root>
    </div>
    <Tabs.Root value={tab} onValueChange={switchTab}>
      <Tabs.List class="hidden sm:flex">
        {#each tabs as item (item)}<Tabs.Trigger value={item}>
            {t.tabs[item]}{#if tabHasError(item)}
              <span role="img" class="text-error" aria-label={t.invalid}>
                ●
              </span>{/if}{#if tabChanged(item)}
              <span role="img" aria-label={t.changed}>•</span>{/if}
          </Tabs.Trigger>{/each}
      </Tabs.List>
    </Tabs.Root>
    {#if visitedCategories}<div hidden={tab !== 'categorias'}>
        <Categories
          bind:dirty={categoryDirty}
          onsessionexpired={() => (session = true)}
        />
      </div>{/if}
    <form
      class="grid gap-lg"
      inert={busy}
      aria-busy={busy}
      novalidate
      onsubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div hidden={tab !== 'portada'} class="grid gap-lg">
        <TextField
          form={fieldsForm}
          name="siteName"
          id="settings-siteName"
          label={t.siteName}
          bind:value={siteName}
          error={errors.siteName}
        /><TextField
          form={fieldsForm}
          name="tagline"
          id="settings-tagline"
          label={t.tagline}
          bind:value={tagline}
          error={errors.tagline}
        /><TextField
          form={fieldsForm}
          name="hero.title"
          id="settings-hero.title"
          label={t.heroTitle}
          bind:value={heroTitle}
          error={errors['hero.title']}
        /><TextField
          form={fieldsForm}
          name="hero.subtitle"
          id="settings-hero.subtitle"
          label={t.heroSubtitle}
          bind:value={heroSubtitle}
          error={errors['hero.subtitle']}
          multiline
        /><ImageField
          id="settings-hero.mediaId"
          label={t.heroImage}
          media={heroMedia}
          invalid={!!heroMedia && missingMedia.includes(heroMedia.id)}
          onchoose={() => {
            pickerTarget = 'hero';
            picker = true;
          }}
          onremove={() => (heroMedia = null)}
        /><TextField
          form={fieldsForm}
          name="hero.ctaLabel"
          id="settings-hero.ctaLabel"
          label={t.ctaLabel}
          bind:value={ctaLabel}
          error={errors['hero.ctaLabel']}
        /><TextField
          form={fieldsForm}
          name="hero.ctaUrl"
          id="settings-hero.ctaUrl"
          label={t.ctaUrl}
          bind:value={ctaUrl}
          error={errors['hero.ctaUrl']}
        />
      </div>
      <div hidden={tab !== 'quienes'} class="grid gap-lg">
        <TextField
          form={fieldsForm}
          name="about.title"
          id="settings-about.title"
          label={t.aboutTitle}
          bind:value={aboutTitle}
          error={errors['about.title']}
        /><ImageField
          id="settings-about.mediaId"
          label={t.aboutImage}
          media={aboutMedia}
          invalid={!!aboutMedia && missingMedia.includes(aboutMedia.id)}
          onchoose={() => {
            pickerTarget = 'about';
            picker = true;
          }}
          onremove={() => (aboutMedia = null)}
        />{#if visitedAbout && Editor}<Editor
            id="settings-about.contentJson"
            label={t.aboutContent}
            describedby="settings-about-error"
            userId={page.data.user.id}
            isAdmin
            bind:value={aboutContent}
            bind:valid={aboutValid}
            bind:stale
          />{/if}
        <p id="settings-about-error" class="text-error" aria-live="polite">
          {editorError('about.contentJson')}
        </p>
      </div>
      <div hidden={tab !== 'contacto'} class="grid gap-lg">
        <TextField
          form={fieldsForm}
          name="contact.email"
          id="settings-contact.email"
          label={t.email}
          type="email"
          bind:value={email}
          error={errors['contact.email']}
        /><TextField
          form={fieldsForm}
          name="contact.phone"
          id="settings-contact.phone"
          label={t.phone}
          type="tel"
          bind:value={phone}
          error={errors['contact.phone']}
        /><TextField
          form={fieldsForm}
          name="contact.address"
          id="settings-contact.address"
          label={t.address}
          bind:value={address}
          error={errors['contact.address']}
          multiline
        /><TextField
          form={fieldsForm}
          name="contact.mapUrl"
          id="settings-contact.mapUrl"
          label={t.mapUrl}
          type="url"
          bind:value={mapUrl}
          error={errors['contact.mapUrl']}
        />
      </div>
      <div hidden={tab !== 'privacidad'} class="grid gap-lg">
        <p class="text-body-sm text-muted">{t.privacyHelp}</p>
        {#if visitedPrivacy && Editor}<Editor
            id="settings-privacy.contentJson"
            label={t.privacyContent}
            describedby="settings-privacy-error"
            userId={page.data.user.id}
            isAdmin
            bind:value={privacyContent}
            bind:valid={privacyValid}
            bind:stale
          />{/if}
        <p id="settings-privacy-error" class="text-error" aria-live="polite">
          {editorError('privacy.contentJson')}
        </p>
      </div>
      <div hidden={tab !== 'seo'} class="grid gap-lg">
        <TextField
          form={fieldsForm}
          name="seo.title"
          id="settings-seo.title"
          label={t.seoTitle}
          bind:value={seoTitle}
          error={errors['seo.title']}
        /><TextField
          form={fieldsForm}
          name="seo.description"
          id="settings-seo.description"
          label={t.seoDescription}
          bind:value={seoDescription}
          error={errors['seo.description']}
          multiline
        />
        <p class="text-body-sm text-muted">{t.ogHelp}</p>
        <ImageField
          id="settings-seo.ogMediaId"
          label={t.ogImage}
          media={ogMedia}
          invalid={!!ogMedia && missingMedia.includes(ogMedia.id)}
          onchoose={() => {
            pickerTarget = 'seo';
            picker = true;
          }}
          onremove={() => (ogMedia = null)}
        />
      </div>
      {#if stale.length && showStale}<StaleNotice
          items={stale}
          isAdmin
          onclose={() => (showStale = false)}
          onsessionexpired={() => (session = true)}
          onupdated={(updated) => {
            stale = stale.filter(
              (item) =>
                !updated.some(
                  (entry) => entry.type === item.type && entry.id === item.id,
                ),
            );
            if (dirty) toast.warning(t.versionAdvanced);
            else void load();
          }}
        />{/if}
      {#if busy}<p role="status">{t.saving}</p>{/if}
      {#if tab !== 'categorias'}<div
          class="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-surface p-md sm:static sm:border-0 sm:p-0"
        >
          <Button type="submit" disabled={busy || !dirty}>{t.save}</Button>
        </div>{/if}
    </form>
  </div>
  <MediaPicker
    bind:open={picker}
    userId={page.data.user.id}
    isAdmin
    requireAlt
    bind:stale
    onselect={(items) => {
      const item = items[0] ?? null;
      if (pickerTarget === 'hero') heroMedia = item;
      else if (pickerTarget === 'about') aboutMedia = item;
      else ogMedia = item;
    }}
  />
  <ConflictDialog
    bind:open={conflict}
    message={conflictMessage}
    changes={JSON.stringify(
      { about: aboutContent, privacy: privacyContent },
      null,
      2,
    )}
    onreload={load}
  />
{/if}
<SessionExpiredDialog
  bind:open={session}
  userId={page.data.user.id}
  resourceKey={resource}
  value={draft()}
/>

<ConfirmDialog
  fullscreen
  bind:open={leaveOpen}
  title={dialogsText.leaveTitle}
  description={dialogsText.leaveDescription}
  confirmLabel={dialogsText.leave}
  onconfirm={() => {
    if (destination) {
      leaveAllowed = true;
      /* eslint-disable-next-line svelte/no-navigation-without-resolve */ void goto(
        destination,
      );
    }
  }}
/>
