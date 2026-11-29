import { media, post, album, albumPhoto, siteSettings } from '@fo/db';
import type {
  MediaQuery,
  MediaPatch,
  MediaUsage,
  StaleContent,
} from '@fo/shared/schemas/media';
import { inArray, eq, and, desc, count, sql, like } from 'drizzle-orm';
import type { Deps } from '../../env';

export async function getMediaByIds(deps: Deps, ids: string[]) {
  if (ids.length === 0) return [];
  // Stay within D1's bound-parameter limit for large rich-content documents.
  const rows: (typeof media.$inferSelect)[] = [];
  const unique = [...new Set(ids)];
  for (let offset = 0; offset < unique.length; offset += 100) {
    rows.push(
      ...(await deps.db
        .select()
        .from(media)
        .where(inArray(media.id, unique.slice(offset, offset + 100)))),
    );
  }
  return rows;
}

export async function list(deps: Deps, query: MediaQuery) {
  // instr treats %, _ and quotes as literal user text, not LIKE wildcards.
  const filter = query.q
    ? sql`(instr(lower(coalesce(${media.originalName}, '')), lower(${query.q})) > 0
        or instr(lower(${media.altText}), lower(${query.q})) > 0
        or instr(lower(coalesce(${media.credit}, '')), lower(${query.q})) > 0)`
    : undefined;
  const items = await deps.db
    .select()
    .from(media)
    .where(filter)
    .orderBy(desc(media.createdAt), desc(media.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
  const [result] = await deps.db
    .select({ total: count() })
    .from(media)
    .where(filter);
  return { items, total: result?.total ?? 0 };
}

export function insert(deps: Deps, row: typeof media.$inferInsert) {
  return deps.db.insert(media).values(row).returning();
}

export function update(
  deps: Deps,
  id: string,
  previousUpdatedAt: Date,
  patch: MediaPatch,
) {
  const updatedAt = new Date(
    Math.max(deps.now().getTime(), previousUpdatedAt.getTime() + 1),
  );
  return deps.db
    .update(media)
    .set({ ...patch, updatedAt })
    .where(and(eq(media.id, id), eq(media.updatedAt, previousUpdatedAt)))
    .returning();
}

export function remove(deps: Deps, id: string) {
  return deps.db.delete(media).where(eq(media.id, id)).returning();
}

export async function usage(deps: Deps, id: string): Promise<MediaUsage[]> {
  const pattern = `%"mediaId":"${id}"%`;
  const covers = await deps.db
    .select({ id: post.id, title: post.title })
    .from(post)
    .where(eq(post.coverMediaId, id));
  const bodies = await deps.db
    .select({ id: post.id, title: post.title })
    .from(post)
    .where(like(post.contentJson, pattern));
  const albumCovers = await deps.db
    .select({ id: album.id, title: album.title })
    .from(album)
    .where(eq(album.coverMediaId, id));
  const photos = await deps.db
    .select({ id: album.id, title: album.title })
    .from(albumPhoto)
    .innerJoin(album, eq(albumPhoto.albumId, album.id))
    .where(eq(albumPhoto.mediaId, id));
  const settings = await deps.db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1));
  const uses: MediaUsage[] = [
    ...covers.map((row) => ({ ...row, type: 'post_cover' as const })),
    ...bodies.map((row) => ({ ...row, type: 'post_content' as const })),
    ...albumCovers.map((row) => ({ ...row, type: 'album_cover' as const })),
    ...photos.map((row) => ({ ...row, type: 'album_photo' as const })),
  ];
  for (const row of settings) {
    const add = (type: MediaUsage['type'], title: string) =>
      uses.push({ type, id: String(row.id), title });
    if (row.heroMediaId === id) add('settings_hero', 'Portada del sitio');
    if (row.aboutMediaId === id) add('settings_about', 'Quiénes somos');
    if (row.defaultOgMediaId === id)
      add('settings_og', 'Imagen para compartir');
    // Same canonical compact JSON contract as post.content_json (ADR-0022).
    if (row.aboutContentJson.includes(`"mediaId":"${id}"`))
      add('settings_about_content', 'Texto de quiénes somos');
    if (row.privacyContentJson.includes(`"mediaId":"${id}"`))
      add('settings_privacy_content', 'Aviso de privacidad');
  }
  return uses.sort(
    (a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id),
  );
}

/** Informational only: body HTML embeds alt text; covers and albums do not. */
export async function staleContentForMedia(
  deps: Deps,
  mediaId: string,
): Promise<StaleContent[]> {
  const needle = `"mediaId":"${mediaId}"`;
  const bodies = await deps.db
    .select({ id: post.id, title: post.title })
    .from(post)
    .where(
      and(
        eq(post.status, 'published'),
        sql`instr(${post.contentJson}, ${needle}) > 0`,
      ),
    );
  const [settings] = await deps.db
    .select({
      aboutTitle: siteSettings.aboutTitle,
      aboutMatches: sql<number>`instr(${siteSettings.aboutContentJson}, ${needle})`,
      privacyMatches: sql<number>`instr(${siteSettings.privacyContentJson}, ${needle})`,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1));
  const uses: StaleContent[] = bodies.map((row) => ({
    ...row,
    type: 'post_content',
  }));
  if (settings && settings.aboutMatches > 0)
    uses.push({
      type: 'settings_about_content',
      id: '1',
      title: settings.aboutTitle,
    });
  if (settings && settings.privacyMatches > 0)
    uses.push({
      type: 'settings_privacy_content',
      id: '1',
      title: 'Aviso de privacidad',
    });
  return uses.sort(
    (a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id),
  );
}
