import { auditLog, media, post, postSlugRedirect, siteSettings } from '@fo/db';
import type { ContentDocument } from '@fo/shared/content/schema';
import type { PostStatus } from '@fo/shared/enums';
import { uuidv7 } from '@fo/shared/ids';
import type {
  SiteSettingsDetail,
  UpdateSettingsInput,
} from '@fo/shared/schemas/settings';
import { expect } from 'vitest';
import { testDeps } from '../helpers/db';

export const deps = testDeps();
export const json = (body: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
export const imageDoc = (id: string): ContentDocument => ({
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'Texto & original' }],
    },
    { type: 'image', attrs: { mediaId: id } },
    { type: 'image', attrs: { mediaId: id, caption: 'Pie & original' } },
  ],
});
export async function seedPost(
  content: ContentDocument,
  status: PostStatus = 'published',
) {
  const [row] = await deps.db
    .insert(post)
    .values({
      id: uuidv7(),
      slug: `nota-${uuidv7()}`,
      title: 'Nota original',
      excerpt: 'Resumen',
      categoryId: 'cat_noticia',
      status,
      publishedAt: status === 'published' ? new Date(0) : null,
      contentJson: JSON.stringify(content),
      contentHtml: '<p>HTML anterior</p>',
      updatedAt: new Date(4_000_000_000_000),
    })
    .returning();
  return row!;
}
export async function snapshot() {
  return {
    posts: await deps.db.select().from(post).orderBy(post.id),
    redirects: await deps.db
      .select()
      .from(postSlugRedirect)
      .orderBy(postSlugRedirect.oldSlug),
    settings: await deps.db.select().from(siteSettings),
    media: await deps.db.select().from(media).orderBy(media.id),
    audit: await deps.db.select().from(auditLog).orderBy(auditLog.id),
  };
}
export async function expectError(
  response: Response,
  status: number,
  code: string,
) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}
export function settingsInput(row: SiteSettingsDetail): UpdateSettingsInput {
  return {
    siteName: row.siteName,
    tagline: row.tagline,
    hero: {
      title: row.hero.title,
      subtitle: row.hero.subtitle,
      mediaId: row.hero.mediaId,
      ctaLabel: row.hero.ctaLabel,
      ctaUrl: row.hero.ctaUrl,
    },
    about: {
      title: row.about.title,
      contentJson: row.about.contentJson,
      mediaId: row.about.mediaId,
    },
    contact: row.contact,
    privacy: { contentJson: row.privacy.contentJson },
    seo: {
      title: row.seo.title,
      description: row.seo.description,
      ogMediaId: row.seo.ogMediaId,
    },
    updatedAt: row.updatedAt,
  };
}
