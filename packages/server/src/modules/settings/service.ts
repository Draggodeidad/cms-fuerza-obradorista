import type { AuthUser } from '@fo/shared/auth';
import {
  collectMediaIds,
  contentDocumentSchema,
  type ContentDocument,
} from '@fo/shared/content/schema';
import { isoDate, type MediaItem } from '@fo/shared/dto';
import type {
  SiteSettingsDetail,
  UpdateSettingsInput,
} from '@fo/shared/schemas/settings';
import type { Deps } from '../../env';
import { renderContent } from '../../content/render';
import { AppError } from '../../http/errors';
import { auditInsert } from '../audit/service';
import { getMediaByIds } from '../media/service';
import * as repository from './repository';

function readContent(json: string): ContentDocument {
  const value: unknown = JSON.parse(json);
  // The original singleton seed uses {} for an unedited document.
  if (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
  )
    return { type: 'doc', content: [] };
  return contentDocumentSchema.parse(value);
}

async function toDetail(
  deps: Deps,
  row: repository.SettingsRow,
): Promise<SiteSettingsDetail> {
  const ids = [row.heroMediaId, row.aboutMediaId, row.defaultOgMediaId].filter(
    (id): id is string => id !== null,
  );
  const items = new Map(
    (await getMediaByIds(deps, ids)).map((item) => [item.id, item]),
  );
  const image = (id: string | null) =>
    id === null ? null : (items.get(id) ?? null);
  return {
    id: 1,
    siteName: row.siteName,
    tagline: row.tagline,
    hero: {
      title: row.heroTitle,
      subtitle: row.heroSubtitle,
      mediaId: row.heroMediaId,
      media: image(row.heroMediaId),
      ctaLabel: row.heroCtaLabel,
      ctaUrl: row.heroCtaUrl,
    },
    about: {
      title: row.aboutTitle,
      contentJson: readContent(row.aboutContentJson),
      contentHtml: row.aboutContentHtml,
      mediaId: row.aboutMediaId,
      media: image(row.aboutMediaId),
    },
    contact: {
      email: row.contactEmail,
      phone: row.contactPhone,
      address: row.contactAddress,
      mapUrl: row.contactMapUrl,
    },
    privacy: {
      contentJson: readContent(row.privacyContentJson),
      contentHtml: row.privacyContentHtml,
    },
    seo: {
      title: row.defaultSeoTitle,
      description: row.defaultSeoDescription,
      ogMediaId: row.defaultOgMediaId,
      ogMedia: image(row.defaultOgMediaId),
    },
    updatedBy: row.updatedBy,
    updatedAt: isoDate(row.updatedAt),
  };
}

async function requireSettings(deps: Deps) {
  const row = await repository.get(deps);
  if (!row)
    throw new AppError('NOT_FOUND', 'No encontramos los datos del sitio.');
  return row;
}

export async function getSettings(
  deps: Deps,
  actor: AuthUser,
): Promise<SiteSettingsDetail> {
  void actor;
  return toDetail(deps, await requireSettings(deps));
}

export async function updateSettings(
  deps: Deps,
  actor: AuthUser,
  input: UpdateSettingsInput,
): Promise<SiteSettingsDetail> {
  const current = await requireSettings(deps);
  if (input.updatedAt !== isoDate(current.updatedAt))
    throw new AppError('EDIT_CONFLICT');
  const ids = [
    ...new Set(
      [
        input.hero.mediaId,
        input.about.mediaId,
        input.seo.ogMediaId,
        ...collectMediaIds(input.about.contentJson),
        ...collectMediaIds(input.privacy.contentJson),
      ].filter((id): id is string => id !== null),
    ),
  ];
  const media = new Map<string, MediaItem>(
    (await getMediaByIds(deps, ids)).map((item) => [item.id, item]),
  );
  const missing = ids.filter((id) => !media.has(id));
  if (missing.length)
    throw new AppError(
      'VALIDATION_ERROR',
      'Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.',
      { mediaIds: missing },
    );
  const options = { resolveMedia: (id: string) => media.get(id) };
  const [aboutContentHtml, privacyContentHtml] = await Promise.all([
    renderContent(input.about.contentJson, options),
    renderContent(input.privacy.contentJson, options),
  ]);
  const mutation = repository.update(deps, current.updatedAt, {
    siteName: input.siteName,
    tagline: input.tagline,
    heroTitle: input.hero.title,
    heroSubtitle: input.hero.subtitle,
    heroMediaId: input.hero.mediaId,
    heroCtaLabel: input.hero.ctaLabel,
    heroCtaUrl: input.hero.ctaUrl,
    aboutTitle: input.about.title,
    aboutContentJson: JSON.stringify(input.about.contentJson),
    aboutContentHtml,
    aboutMediaId: input.about.mediaId,
    contactEmail: input.contact.email,
    contactPhone: input.contact.phone,
    contactAddress: input.contact.address,
    contactMapUrl: input.contact.mapUrl,
    privacyContentJson: JSON.stringify(input.privacy.contentJson),
    privacyContentHtml,
    defaultSeoTitle: input.seo.title,
    defaultSeoDescription: input.seo.description,
    defaultOgMediaId: input.seo.ogMediaId,
    updatedBy: actor.id,
    updatedAt: new Date(
      Math.max(deps.now().getTime(), current.updatedAt.getTime() + 1),
    ),
  });
  const [rows] = await deps.db.batch([
    mutation,
    auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: 'update',
        entityType: 'site_settings',
        entityId: '1',
        summary: 'Datos del sitio actualizados.',
      },
      { onlyIfChanged: true },
    ),
  ]);
  const row = rows[0];
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toDetail(deps, row);
}

export async function rerenderSettings(
  deps: Deps,
  actor: AuthUser,
): Promise<SiteSettingsDetail> {
  const current = await requireSettings(deps);
  const about = readContent(current.aboutContentJson);
  const privacy = readContent(current.privacyContentJson);
  const ids = [
    ...new Set([...collectMediaIds(about), ...collectMediaIds(privacy)]),
  ];
  const media = new Map(
    (await getMediaByIds(deps, ids)).map((item) => [item.id, item]),
  );
  const missing = ids.filter((id) => !media.has(id));
  if (missing.length)
    throw new AppError(
      'VALIDATION_ERROR',
      'Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.',
      { mediaIds: missing },
    );
  const options = { resolveMedia: (id: string) => media.get(id) };
  const [aboutContentHtml, privacyContentHtml] = await Promise.all([
    renderContent(about, options),
    renderContent(privacy, options),
  ]);
  const [rows] = await deps.db.batch([
    repository.update(deps, current.updatedAt, {
      aboutContentHtml,
      privacyContentHtml,
      updatedBy: actor.id,
      updatedAt: new Date(
        Math.max(deps.now().getTime(), current.updatedAt.getTime() + 1),
      ),
    }),
    auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: 'update',
        entityType: 'site_settings',
        entityId: '1',
        summary: 'HTML de los datos del sitio actualizado.',
        metadata: { change: 'content_rerendered' },
      },
      { onlyIfChanged: true },
    ),
  ]);
  const row = rows[0];
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toDetail(deps, row);
}
