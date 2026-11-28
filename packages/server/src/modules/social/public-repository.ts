import { socialLink } from '@fo/db';
import { asc, eq } from 'drizzle-orm';
import type { Deps } from '../../env';

export function listVisibleSocialLinks(deps: Deps) {
  return deps.db
    .select({
      id: socialLink.id,
      platform: socialLink.platform,
      label: socialLink.label,
      handle: socialLink.handle,
      url: socialLink.url,
      sortOrder: socialLink.sortOrder,
    })
    .from(socialLink)
    .where(eq(socialLink.isVisible, true))
    .orderBy(asc(socialLink.sortOrder), asc(socialLink.id));
}
