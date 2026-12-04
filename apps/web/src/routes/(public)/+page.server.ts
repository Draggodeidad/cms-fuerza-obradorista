import { getReader } from '$lib/server/public-reader';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  if (import.meta.env.DEV && event.url.searchParams.has('__t29_error')) {
    throw new Error('T29 simulated failure');
  }
  const home = await getReader(event).getHome();
  if (import.meta.env.DEV) {
    if (
      event.url.searchParams.has('__t29_long_social') &&
      home.socialLinks[0]
    ) {
      home.socialLinks[0] = {
        ...home.socialLinks[0],
        label: 'L'.repeat(200),
        handle: 'H'.repeat(200),
      };
    }
    if (event.url.searchParams.has('__t29_no_featured'))
      home.featuredPost = null;
    if (event.url.searchParams.has('__t29_no_hero_image'))
      home.settings.heroMedia = null;
    if (event.url.searchParams.has('__t29_empty')) {
      home.featuredPost = null;
      home.recentPosts = [];
      home.latestAlbums = [];
      home.socialLinks = [];
      home.settings = {
        ...home.settings,
        aboutTitle: '',
        aboutContentHtml: '',
        aboutMedia: null,
        contactEmail: null,
        contactPhone: null,
        contactAddress: null,
        contactMapUrl: null,
      };
    }
  }
  const canonical = new URL('/', event.url.origin).href;
  return {
    home,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'PoliticalParty',
      name: home.settings.siteName,
      url: canonical,
      sameAs: home.socialLinks.map((link) => link.url),
    },
  };
};
