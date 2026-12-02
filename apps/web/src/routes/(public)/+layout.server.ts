import { getReader } from '$lib/server/public-reader';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
  const reader = getReader(event);
  try {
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
