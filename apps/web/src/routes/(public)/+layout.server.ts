import { getReader } from '$lib/server/public-reader';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
  try {
    if (import.meta.env.DEV && event.url.searchParams.has('__t06_no_db'))
      throw new Error('T06 simulated failure');
    const reader = getReader(event);
    const [settings, socialLinks] = await Promise.all([
      reader.getSiteSettings(),
      reader.listVisibleSocialLinks(),
    ]);
    return {
      settings,
      socialLinks,
      canonical: new URL(event.url.pathname, event.url.origin).href,
    };
  } catch (cause) {
    if (event.route.id === '/(public)/[...path]') {
      return {
        settings: null,
        socialLinks: [],
        canonical: new URL(event.url.pathname, event.url.origin).href,
      };
    }
    throw cause;
  }
};
