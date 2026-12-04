<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { SvelteURL } from 'svelte/reactivity';
  import { beforeNavigate, replaceState } from '$app/navigation';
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
  import { Button } from '$lib/components/ui/button';
  import * as Tabs from '$lib/components/ui/tabs';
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
    session = $state(false);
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
    if (
      tab === 'categorias' &&
      value !== tab &&
      categoryDirty &&
      !confirm(t.unsaved)
    )
      return;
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
  async function load() {
    loading = true;
    error = '';
    requestId = '';
    const fetchWithId: typeof fetch = async (...args) => {
      const result = await fetch(...args);
      requestId = result.headers.get('x-request-id') ?? '';
      return result;
    };
    const response = await call(
      createApi(fetchWithId).api.admin.settings.$get({ query: {} }),
    );
    loading = false;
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
    errors = {};
    missingMedia = [];
    const parsed = updateSettingsSchema.safeParse(values());
    if (!parsed.success || !aboutValid || !privacyValid) {
      if (!parsed.success)
        for (const issue of parsed.error.issues)
          errors[issue.path.join('.')] = issue.message;
      if (!aboutValid) errors['about.contentJson'] = t.invalid;
      if (!privacyValid) errors['privacy.contentJson'] = t.invalid;
      await focusError();
      return;
    }
    busy = true;
    error = '';
    const response = await call(
      createApi(fetch).api.admin.settings.$put({
        query: {},
        json: parsed.data,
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
        conflictMessage = response.error.message;
        conflict = true;
        return;
      }
      if (response.error.code === 'VALIDATION_ERROR') {
        errors = fieldErrors(response.error.details, response.error.message);
        missingMedia = mediaErrors(response.error.details);
        if (missingMedia.length) error = t.mediaMissing;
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
    let key = Object.keys(errors)[0];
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
      document
        .getElementById(imageNodeId('settings-' + key, missingMedia[0] ?? ''))
        ?.scrollIntoView({ block: 'center' });
    }
    const element = document.getElementById('settings-' + key);
    (element?.querySelector<HTMLElement>('button') ?? element)?.focus();
  }
  beforeNavigate((navigation) => {
    if (
      (dirty || categoryDirty) &&
      !navigation.willUnload &&
      !confirm(t.unsaved)
    )
      navigation.cancel();
  });
  onMount(() => {
    switchTab(
      new URL(window.location.href).searchParams.get('tab') ?? 'portada',
    );
    void load();
    const unload = (event: BeforeUnloadEvent) => {
      if (dirty || categoryDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', unload);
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
      window.removeEventListener('beforeunload', unload);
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
  <div class="mt-lg grid gap-lg pb-3xl">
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
    {#if error}<p role="alert" class="text-error">{error}</p>{/if}
    {#if tab !== 'categorias'}<UnsavedBar {dirty} />{/if}
    <div class="grid gap-sm sm:hidden">
      <label class="text-label-md" for="settings-tab">
        {t.tabLabel}
      </label><select
        id="settings-tab"
        class="min-h-touch-target w-full rounded-md border border-rule bg-surface p-sm"
        value={tab}
        onchange={(event) => switchTab(event.currentTarget.value)}
      >
        {#each tabs as item (item)}<option value={item}>
            {t.tabs[item]}
          </option>{/each}
      </select>
    </div>
    <Tabs.Root value={tab} onValueChange={switchTab}>
      <Tabs.List class="hidden sm:flex">
        {#each tabs as item (item)}<Tabs.Trigger value={item}>
            {t.tabs[
              item
            ]}{#if Object.keys(errors).some((key) => tabFor(key) === item)}
              <span class="text-error" aria-label={t.invalid}>
                ●
              </span>{/if}{#if tabChanged(item)}
              <span aria-label={t.changed}>•</span>{/if}
          </Tabs.Trigger>{/each}
      </Tabs.List>
    </Tabs.Root>
    {#if visitedCategories}<div hidden={tab !== 'categorias'}>
        <Categories
          bind:dirty={categoryDirty}
          onsessionexpired={() => (session = true)}
        />
      </div>{/if}
    <div hidden={tab !== 'portada'} class="grid gap-lg">
      <TextField
        id="settings-siteName"
        label={t.siteName}
        bind:value={siteName}
        error={errors.siteName}
      /><TextField
        id="settings-tagline"
        label={t.tagline}
        bind:value={tagline}
        error={errors.tagline}
      /><TextField
        id="settings-hero.title"
        label={t.heroTitle}
        bind:value={heroTitle}
        error={errors['hero.title']}
      /><TextField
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
        id="settings-hero.ctaLabel"
        label={t.ctaLabel}
        bind:value={ctaLabel}
        error={errors['hero.ctaLabel']}
      /><TextField
        id="settings-hero.ctaUrl"
        label={t.ctaUrl}
        bind:value={ctaUrl}
        error={errors['hero.ctaUrl']}
      />
    </div>
    <div hidden={tab !== 'quienes'} class="grid gap-lg">
      <TextField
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
          userId={page.data.user.id}
          isAdmin
          bind:value={aboutContent}
          bind:valid={aboutValid}
          bind:stale
        />{/if}{#if errors['about.contentJson']}<p class="text-error">
          {errors['about.contentJson']}
        </p>{/if}
    </div>
    <div hidden={tab !== 'contacto'} class="grid gap-lg">
      <TextField
        id="settings-contact.email"
        label={t.email}
        type="email"
        bind:value={email}
        error={errors['contact.email']}
      /><TextField
        id="settings-contact.phone"
        label={t.phone}
        type="tel"
        bind:value={phone}
        error={errors['contact.phone']}
      /><TextField
        id="settings-contact.address"
        label={t.address}
        bind:value={address}
        error={errors['contact.address']}
        multiline
      /><TextField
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
          userId={page.data.user.id}
          isAdmin
          bind:value={privacyContent}
          bind:valid={privacyValid}
          bind:stale
        />{/if}{#if errors['privacy.contentJson']}<p class="text-error">
          {errors['privacy.contentJson']}
        </p>{/if}
    </div>
    <div hidden={tab !== 'seo'} class="grid gap-lg">
      <TextField
        id="settings-seo.title"
        label={t.seoTitle}
        bind:value={seoTitle}
        error={errors['seo.title']}
      /><TextField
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
    {#if tab !== 'categorias'}<div
        class="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-surface p-md sm:static sm:border-0 sm:p-0"
      >
        <Button disabled={busy || !dirty} onclick={save}>{t.save}</Button>
      </div>{/if}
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
