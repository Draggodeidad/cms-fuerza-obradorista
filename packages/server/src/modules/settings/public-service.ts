import { isoDate } from '@fo/shared/dto';
import type {
  PublicPrivacyNotice,
  PublicSiteSettings,
} from '@fo/shared/schemas/public';
import type { Deps } from '../../env';
import { getPublicMediaByIds } from '../../public/media';
import * as repository from './public-repository';

export async function getSiteSettings(deps: Deps): Promise<PublicSiteSettings> {
  const row = await repository.getSiteSettings(deps);
  // The data migration always installs this singleton. Absence is an
  // operational failure rather than silently invented public content.
  if (!row) throw new Error('Missing site_settings singleton');
  const {
    heroMediaId,
    aboutMediaId,
    defaultOgMediaId,
    updatedAt,
    ...settings
  } = row;
  const images = await getPublicMediaByIds(deps, [
    heroMediaId,
    aboutMediaId,
    defaultOgMediaId,
  ]);
  return {
    ...settings,
    heroMedia: heroMediaId === null ? null : (images.get(heroMediaId) ?? null),
    aboutMedia:
      aboutMediaId === null ? null : (images.get(aboutMediaId) ?? null),
    defaultOgMedia:
      defaultOgMediaId === null ? null : (images.get(defaultOgMediaId) ?? null),
    updatedAt: isoDate(updatedAt),
  };
}

export function getPrivacyNotice(
  settings: PublicSiteSettings,
): PublicPrivacyNotice {
  return {
    contentHtml: settings.privacyContentHtml,
    updatedAt: settings.updatedAt,
  };
}
