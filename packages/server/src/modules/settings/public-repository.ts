import { siteSettings } from '@fo/db';
import { eq } from 'drizzle-orm';
import type { Deps } from '../../env';

export async function getSiteSettings(deps: Deps) {
  const [row] = await deps.db
    .select({
      siteName: siteSettings.siteName,
      tagline: siteSettings.tagline,
      heroTitle: siteSettings.heroTitle,
      heroSubtitle: siteSettings.heroSubtitle,
      heroMediaId: siteSettings.heroMediaId,
      heroCtaLabel: siteSettings.heroCtaLabel,
      heroCtaUrl: siteSettings.heroCtaUrl,
      aboutTitle: siteSettings.aboutTitle,
      aboutContentHtml: siteSettings.aboutContentHtml,
      aboutMediaId: siteSettings.aboutMediaId,
      contactEmail: siteSettings.contactEmail,
      contactPhone: siteSettings.contactPhone,
      contactAddress: siteSettings.contactAddress,
      contactMapUrl: siteSettings.contactMapUrl,
      privacyContentHtml: siteSettings.privacyContentHtml,
      defaultSeoTitle: siteSettings.defaultSeoTitle,
      defaultSeoDescription: siteSettings.defaultSeoDescription,
      defaultOgMediaId: siteSettings.defaultOgMediaId,
      updatedAt: siteSettings.updatedAt,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);
  return row ?? null;
}
