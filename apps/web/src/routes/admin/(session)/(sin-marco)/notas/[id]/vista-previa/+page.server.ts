import { getReader } from '$lib/server/public-reader';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const reader = getReader(event);
  const [settings, socialLinks] = await Promise.all([
    reader.getSiteSettings(),
    reader.listVisibleSocialLinks(),
  ]);
  return {
    settings: {
      siteName: settings.siteName,
      tagline: settings.tagline,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      contactAddress: settings.contactAddress,
    },
    socialLinks: socialLinks.map(({ id, platform, url }) => ({
      id,
      platform,
      url,
    })),
  };
};
