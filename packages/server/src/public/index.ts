import type {
  PublicHome,
  PublicPageQuery,
  PublicPostsQuery,
  SitemapEntry,
} from '@fo/shared/schemas/public';
import type { Deps } from '../env';
import * as albums from '../modules/albums/public-service';
import * as posts from '../modules/posts/public-service';
import * as settings from '../modules/settings/public-service';
import * as social from '../modules/social/public-service';
import type { ReadCache } from './cache';

export { createNoopReadCache, type ReadCache } from './cache';
export type PublicReaderDeps = Deps & { readCache: ReadCache };

/** Request-scoped composition for SvelteKit server loads; no HTTP or globals. */
export function createPublicReader(deps: PublicReaderDeps) {
  const getSiteSettings = () =>
    deps.readCache.read('site-settings', () => settings.getSiteSettings(deps));
  const listVisibleSocialLinks = () =>
    deps.readCache.read('social-links', () =>
      social.listVisibleSocialLinks(deps),
    );

  return {
    getSiteSettings,
    listVisibleSocialLinks,
    getPrivacyNotice: async () =>
      settings.getPrivacyNotice(await getSiteSettings()),
    listCategories: () => posts.listCategories(deps),
    listPublishedPosts: (input: PublicPostsQuery = {}) =>
      posts.listPublishedPosts(deps, input),
    getPostBySlug: (slug: string) => posts.getPostBySlug(deps, slug),
    listPublishedAlbums: (input: PublicPageQuery = {}) =>
      albums.listPublishedAlbums(deps, input),
    getAlbumBySlug: (slug: string) => albums.getAlbumBySlug(deps, slug),
    listRssItems: () => posts.listRssItems(deps),
    async getHome(): Promise<PublicHome> {
      const [siteSettings, homePosts, latestAlbums, socialLinks] =
        await Promise.all([
          getSiteSettings(),
          posts.getHomePosts(deps),
          albums.getLatestAlbums(deps),
          listVisibleSocialLinks(),
        ]);
      return {
        settings: siteSettings,
        ...homePosts,
        latestAlbums,
        socialLinks,
      };
    },
    async listSitemapEntries(): Promise<SitemapEntry[]> {
      const [siteSettings, postEntries, albumEntries] = await Promise.all([
        getSiteSettings(),
        posts.listSitemapEntries(deps),
        albums.listSitemapEntries(deps),
      ]);
      const latest = (entries: SitemapEntry[]) =>
        entries.reduce(
          (lastmod, entry) =>
            entry.lastmod > lastmod ? entry.lastmod : lastmod,
          siteSettings.updatedAt,
        );
      const fixed = [
        { path: '/', lastmod: latest([...postEntries, ...albumEntries]) },
        { path: '/notas', lastmod: latest(postEntries) },
        { path: '/galeria', lastmod: latest(albumEntries) },
        { path: '/aviso-de-privacidad', lastmod: siteSettings.updatedAt },
      ].map(({ path, lastmod }) => ({
        url: new URL(path, deps.env.PUBLIC_SITE_URL).href,
        lastmod,
      }));
      return [...fixed, ...postEntries, ...albumEntries];
    },
  };
}

export type PublicReader = ReturnType<typeof createPublicReader>;
