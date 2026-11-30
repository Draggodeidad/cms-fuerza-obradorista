import { album, category, post, siteSettings, socialLink } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import {
  publicAlbumsPageSchema,
  publicAlbumSchema,
  publicCategorySchema,
  publicHomeSchema,
  publicPostResultSchema,
  publicPostsPageSchema,
  publicPrivacyNoticeSchema,
  publicSiteSettingsSchema,
  publicSocialLinkSchema,
  rssItemSchema,
  sitemapEntrySchema,
} from '@fo/shared/schemas/public';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createNoopReadCache,
  createPublicReader,
  type ReadCache,
} from '../../src/public';
import { publicFixtures, publishedTime, updatedTime } from './fixtures';

function reader(
  deps: Awaited<ReturnType<typeof publicFixtures>>['deps'],
  readCache = createNoopReadCache(),
) {
  return createPublicReader({ ...deps, readCache });
}

function expectPublicOnly(value: unknown) {
  const forbidden = new Set([
    'contentJson',
    'content_json',
    'aboutContentJson',
    'privacyContentJson',
    'authorId',
    'author_id',
    'createdBy',
    'updatedBy',
    'uploadedBy',
    'r2Key',
    'thumbR2Key',
    'originalName',
  ]);
  function visit(item: unknown) {
    if (!item || typeof item !== 'object') return;
    for (const [key, child] of Object.entries(item)) {
      expect(forbidden.has(key), `internal field ${key}`).toBe(false);
      visit(child);
    }
  }
  visit(value);
}

describe('public reader with real D1 fixtures (CA-8)', () => {
  let fixture: Awaited<ReturnType<typeof publicFixtures>>;
  beforeEach(async () => {
    fixture = await publicFixtures();
  });

  it('lists current category names in sort order with only public fields', async () => {
    const api = reader(fixture.deps);
    await fixture.deps.db
      .update(category)
      .set({ name: 'Noticias renovadas', sortOrder: 4 })
      .where(eq(category.slug, 'noticias'));
    const categories = await api.listCategories();
    expect(categories).toEqual([
      { slug: 'comunicados', name: 'Comunicado' },
      { slug: 'actualizaciones', name: 'Actualización' },
      { slug: 'noticias', name: 'Noticias renovadas' },
    ]);
    for (const item of categories)
      expect(publicCategorySchema.parse(item)).toEqual(item);
    expect(
      publicCategorySchema.safeParse({ ...categories[0], id: 'internal' })
        .success,
    ).toBe(false);
  });

  it('paginates published posts by 12 and filters both items and count by category', async () => {
    const api = reader(fixture.deps);
    const first = await api.listPublishedPosts({});
    expect(publicPostsPageSchema.parse(first)).toEqual(first);
    expect(first).toMatchObject({ page: 1, pageSize: 12, total: 15 });
    expect(first.items.map((item) => item.slug)).toEqual(
      Array.from({ length: 12 }, (_, i) => `nota-${14 - i}`),
    );
    const second = await api.listPublishedPosts({ page: '2' });
    expect(second.items.map((item) => item.slug)).toEqual([
      'nota-2',
      'nota-1',
      'nota-0',
    ]);
    const category = await api.listPublishedPosts({
      page: 2,
      categorySlug: 'noticias',
    });
    expect(category).toMatchObject({ total: 13, page: 2, pageSize: 12 });
    expect(category.items.map((item) => item.slug)).toEqual(['nota-0']);
    const other = await api.listPublishedPosts({ categorySlug: 'comunicados' });
    expect(other.total).toBe(2);
    expect(other.items.map((item) => item.slug)).toEqual([
      'nota-14',
      'nota-13',
    ]);
    expect(
      await api.listPublishedPosts({ categorySlug: 'inexistente' }),
    ).toMatchObject({ items: [], total: 0 });
    expect(await api.listPublishedPosts({ page: 3 })).toMatchObject({
      items: [],
      total: 15,
    });
    expectPublicOnly(first);
  });

  it('hides draft/archived posts and their old slugs; resolves old published slugs to the current slug', async () => {
    const api = reader(fixture.deps);
    for (const slug of [
      'nota-draft',
      'nota-archived',
      'anterior-draft',
      'anterior-archived',
      'inexistente',
    ]) {
      expect(await api.getPostBySlug(slug)).toBeNull();
    }
    expect(await api.getPostBySlug('nota-anterior')).toEqual({
      kind: 'redirect',
      slug: 'nota-12',
    });
    await fixture.deps.db
      .update(post)
      .set({ slug: 'nota-nueva' })
      .where(eq(post.id, 'public-post-12'));
    expect(await api.getPostBySlug('nota-anterior')).toEqual({
      kind: 'redirect',
      slug: 'nota-nueva',
    });
    await fixture.deps.db
      .update(post)
      .set({ status: 'archived' })
      .where(eq(post.id, 'public-post-12'));
    expect(await api.getPostBySlug('nota-anterior')).toBeNull();
  });

  it('returns safe HTML/ISO DTOs with media URLs and at most 3 latest related posts in the same category', async () => {
    const api = reader(fixture.deps);
    const result = await api.getPostBySlug('nota-12');
    expect(publicPostResultSchema.parse(result)).toEqual(result);
    expect(result?.kind).toBe('post');
    if (result?.kind !== 'post') throw new Error('Expected published post');
    expect(result.related.map((item) => item.slug)).toEqual([
      'nota-11',
      'nota-10',
      'nota-9',
    ]);
    expect(
      result.related.every((item) => item.category.slug === 'noticias'),
    ).toBe(true);
    expect(result.post).toMatchObject({
      contentHtml: '<p>Cuerpo 12</p>',
      seoTitle: 'SEO 12',
      publishedAt: isoDate(publishedTime(12)),
      cover: {
        url: `${fixture.deps.env.MEDIA_BASE_URL}/${fixture.cover.r2Key.replaceAll(' ', '%20')}`,
        altText: fixture.cover.altText,
        credit: fixture.cover.credit,
      },
    });
    const other = await api.getPostBySlug('nota-14');
    expect(
      other?.kind === 'post' && other.related.map((item) => item.slug),
    ).toEqual(['nota-13']);
    expectPublicOnly(result);
  });

  it('selects the newest featured post, the six newest posts, six albums and ordered visible socials for home', async () => {
    const home = await reader(fixture.deps).getHome();
    expect(publicHomeSchema.parse(home)).toEqual(home);
    expect(home.featuredPost?.slug).toBe('nota-11');
    expect(home.recentPosts.map((item) => item.slug)).toEqual([
      'nota-14',
      'nota-13',
      'nota-12',
      'nota-11',
      'nota-10',
      'nota-9',
    ]);
    expect(home.latestAlbums.map((item) => item.slug)).toEqual([
      'album-14',
      'album-13',
      'album-12',
      'album-11',
      'album-10',
      'album-9',
    ]);
    expect(home.socialLinks.map((item) => item.id)).toEqual([
      'visible-first',
      'visible-late',
    ]);
    expect(home.settings.siteName).toBe('Portal de prueba');
    expectPublicOnly(home);
  });

  it('paginates albums and returns only published album details with photos in explicit display order', async () => {
    const api = reader(fixture.deps);
    const page = await api.listPublishedAlbums();
    expect(publicAlbumsPageSchema.parse(page)).toEqual(page);
    expect(page).toMatchObject({ page: 1, pageSize: 12, total: 15 });
    expect(page.items.map((item) => item.slug)).toEqual(
      Array.from({ length: 12 }, (_, i) => `album-${14 - i}`),
    );
    expect(
      (await api.listPublishedAlbums({ page: 2 })).items.map(
        (item) => item.slug,
      ),
    ).toEqual(['album-2', 'album-1', 'album-0']);
    for (const slug of ['album-draft', 'album-archived', 'inexistente'])
      expect(await api.getAlbumBySlug(slug)).toBeNull();
    const detail = await api.getAlbumBySlug('album-14');
    expect(publicAlbumSchema.parse(detail)).toEqual(detail);
    expect(
      detail?.photos.map((item) => [
        item.media.id,
        item.caption,
        item.sortOrder,
      ]),
    ).toEqual([
      [fixture.secondPhoto.id, 'Primera', 10],
      [fixture.cover.id, 'Segunda', 20],
    ]);
    expect(detail?.eventDate).toBe(isoDate(publishedTime(0)));
    expectPublicOnly(detail);
  });

  it('projects settings, privacy and visible social links without internal editor/author/storage data', async () => {
    const api = reader(fixture.deps);
    const settings = await api.getSiteSettings();
    expect(publicSiteSettingsSchema.parse(settings)).toEqual(settings);
    expect(settings).toMatchObject({
      heroMedia: { id: fixture.cover.id },
      aboutMedia: { id: fixture.secondPhoto.id },
      defaultOgMedia: { id: fixture.cover.id },
    });
    const privacy = await api.getPrivacyNotice();
    expect(publicPrivacyNoticeSchema.parse(privacy)).toEqual({
      contentHtml: '<p>Aviso vigente</p>',
      updatedAt: isoDate(publishedTime(0)),
    });
    const social = await api.listVisibleSocialLinks();
    expect(social.map((item) => publicSocialLinkSchema.parse(item))).toEqual(
      social,
    );
    expect(social.map((item) => item.id)).toEqual([
      'visible-first',
      'visible-late',
    ]);
    expectPublicOnly([settings, privacy, social]);
  });

  it('lists all published sitemap URLs/lastmod and only latest published RSS items, ordered by publication', async () => {
    const api = reader(fixture.deps);
    const entries = await api.listSitemapEntries();
    expect(entries.map((item) => sitemapEntrySchema.parse(item))).toEqual(
      entries,
    );
    expect(entries).toHaveLength(34);
    expect(new Set(entries.map((item) => item.url)).size).toBe(entries.length);
    const urls = entries.map((item) => new URL(item.url).pathname);
    expect(urls.slice(0, 4)).toEqual([
      '/',
      '/notas',
      '/galeria',
      '/aviso-de-privacidad',
    ]);
    expect(
      urls.some((url) => /draft|archived|anterior|admin|api/.test(url)),
    ).toBe(false);
    expect(
      entries.find((item) => item.url.endsWith('/notas/nota-0'))?.lastmod,
    ).toBe(isoDate(updatedTime));
    const rss = await api.listRssItems();
    expect(rss.map((item) => rssItemSchema.parse(item))).toEqual(rss);
    expect(rss.map((item) => new URL(item.url).pathname)).toEqual(
      Array.from({ length: 15 }, (_, i) => `/notas/nota-${14 - i}`),
    );
    expect(rss[0]).toMatchObject({
      title: 'Nota 14',
      description: 'Resumen 14',
      publishedAt: isoDate(publishedTime(14)),
    });
    expectPublicOnly([entries, rss]);
  });

  it('bounds the RSS feed to 20 latest published posts without limiting the sitemap', async () => {
    for (let i = 15; i < 25; i++) {
      await fixture.deps.db.insert(post).values({
        id: `rss-${i}`,
        slug: `rss-${i}`,
        title: `Nota ${i}`,
        categoryId: 'cat_noticia',
        status: 'published',
        publishedAt: publishedTime(i),
      });
    }
    const api = reader(fixture.deps);
    const rss = await api.listRssItems();
    expect(rss).toHaveLength(20);
    expect(new URL(rss[0]!.url).pathname).toBe('/notas/rss-24');
    expect(new URL(rss.at(-1)!.url).pathname).toBe('/notas/nota-5');
    expect(await api.listSitemapEntries()).toHaveLength(44);
  });

  it('routes settings/social reads through the injected interface; the initial adapter never caches', async () => {
    const keys: string[] = [];
    const cache: ReadCache = {
      read: (key, load) => {
        keys.push(key);
        return load();
      },
    };
    const api = reader(fixture.deps, cache);
    await api.getHome();
    await api.getPrivacyNotice();
    expect(keys).toEqual(['site-settings', 'social-links', 'site-settings']);
    const uncached = reader(fixture.deps);
    expect((await uncached.getSiteSettings()).siteName).toBe(
      'Portal de prueba',
    );
    expect(await uncached.listVisibleSocialLinks()).toHaveLength(2);
    await fixture.deps.db
      .update(siteSettings)
      .set({ siteName: 'Nombre nuevo' })
      .where(eq(siteSettings.id, 1));
    await fixture.deps.db
      .update(socialLink)
      .set({ isVisible: false })
      .where(eq(socialLink.id, 'visible-first'));
    expect((await uncached.getSiteSettings()).siteName).toBe('Nombre nuevo');
    expect(
      (await uncached.listVisibleSocialLinks()).map((item) => item.id),
    ).toEqual(['visible-late']);
    const independent = reader({
      ...fixture.deps,
      env: {
        ...fixture.deps.env,
        PUBLIC_SITE_URL: 'https://otro.example.test',
        MEDIA_BASE_URL: '/otro-media',
      },
    });
    expect((await independent.getSiteSettings()).heroMedia?.url).toBe(
      `/otro-media/${fixture.cover.r2Key.replaceAll(' ', '%20')}`,
    );
    expect((await independent.listRssItems())[0]?.url).toMatch(
      /^https:\/\/otro.example.test\//,
    );
  });

  it('handles empty public content, nullable media/event dates, and rejects invalid reader input through Zod', async () => {
    const api = reader(fixture.deps);
    for (const page of [0, -1, 1.5, 'texto', null, true]) {
      await expect(api.listPublishedPosts({ page } as never)).rejects.toThrow();
      await expect(
        api.listPublishedAlbums({ page } as never),
      ).rejects.toThrow();
    }
    await expect(
      api.listPublishedPosts({ categorySlug: '../admin' }),
    ).rejects.toThrow();
    await expect(api.getPostBySlug('../admin')).rejects.toThrow();
    await expect(api.getAlbumBySlug('')).rejects.toThrow();
    await fixture.deps.db
      .update(post)
      .set({ coverMediaId: null, isFeatured: false });
    await fixture.deps.db
      .update(album)
      .set({ coverMediaId: null, eventDate: null });
    expect((await api.listPublishedPosts()).items[0]?.cover).toBeNull();
    expect(await api.getAlbumBySlug('album-14')).toMatchObject({
      cover: null,
      eventDate: null,
    });
    expect((await api.getHome()).featuredPost).toBeNull();
    await fixture.deps.db.update(post).set({ status: 'archived' });
    await fixture.deps.db.update(album).set({ status: 'archived' });
    expect(await api.getHome()).toMatchObject({
      featuredPost: null,
      recentPosts: [],
      latestAlbums: [],
    });
    expect(await api.listPublishedPosts()).toMatchObject({
      items: [],
      total: 0,
    });
    expect(await api.listPublishedAlbums()).toMatchObject({
      items: [],
      total: 0,
    });
    expect(await api.listRssItems()).toEqual([]);
    expect(await api.listSitemapEntries()).toHaveLength(4);
  });
});
