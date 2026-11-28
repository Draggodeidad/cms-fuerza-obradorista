import { album, albumPhoto } from '@fo/db';
import { and, asc, count, desc, eq, exists, ne, sql } from 'drizzle-orm';
import type { AlbumsQuery } from '@fo/shared/schemas/albums';
import type { Deps } from '../../env';

export type AlbumRow = typeof album.$inferSelect;
export type AlbumInsert = typeof album.$inferInsert;
export type AlbumChanges = {
  [Key in keyof Omit<AlbumInsert, 'id' | 'createdAt'>]?:
    AlbumInsert[Key] | undefined;
};
type PhotoMutation =
  | { kind: 'add'; mediaIds: string[]; startOrder: number; createdAt: Date }
  | { kind: 'order'; mediaIds: string[] }
  | { kind: 'caption'; mediaId: string; caption: string }
  | { kind: 'remove'; mediaId: string };

function filters(query: AlbumsQuery) {
  return and(
    query.status === undefined ? undefined : eq(album.status, query.status),
    !query.q
      ? undefined
      : sql`(instr(lower(${album.title}), lower(${query.q})) > 0 OR instr(lower(${album.description}), lower(${query.q})) > 0 OR instr(lower(${album.location}), lower(${query.q})) > 0)`,
  );
}
export function list(deps: Deps, query: AlbumsQuery) {
  return deps.db
    .select()
    .from(album)
    .where(filters(query))
    .orderBy(desc(album.updatedAt), desc(album.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
}
export async function total(deps: Deps, query: AlbumsQuery) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(album)
    .where(filters(query));
  return row!.total;
}
export async function get(deps: Deps, id: string) {
  const [row] = await deps.db
    .select()
    .from(album)
    .where(eq(album.id, id))
    .limit(1);
  return row ?? null;
}
export function photos(deps: Deps, id: string) {
  return deps.db
    .select()
    .from(albumPhoto)
    .where(eq(albumPhoto.albumId, id))
    .orderBy(asc(albumPhoto.sortOrder), asc(albumPhoto.mediaId));
}
export async function slugExists(deps: Deps, slug: string, excludeId?: string) {
  const rows = await deps.db
    .select({ id: album.id })
    .from(album)
    .where(
      and(
        eq(album.slug, slug),
        excludeId ? ne(album.id, excludeId) : undefined,
      ),
    )
    .limit(1);
  return rows.length > 0;
}
export async function insert(deps: Deps, values: AlbumInsert) {
  const [row] = await deps.db.insert(album).values(values).returning();
  return row!;
}
function version(current: AlbumRow) {
  return and(eq(album.id, current.id), eq(album.updatedAt, current.updatedAt));
}
export async function update(
  deps: Deps,
  current: AlbumRow,
  changes: AlbumChanges,
) {
  const [row] = await deps.db
    .update(album)
    .set(changes)
    .where(version(current))
    .returning();
  return row ?? null;
}
/** D1 batch is atomic. Every photo statement uses the same album version;
 * the version changes last, so a losing writer changes neither photos nor cover.
 */
export async function mutatePhotos(
  deps: Deps,
  current: AlbumRow,
  changes: AlbumChanges,
  mutation: PhotoMutation,
) {
  const guard = exists(
    deps.db.select({ id: album.id }).from(album).where(version(current)),
  );
  const statements = [];
  if (mutation.kind === 'add') {
    for (const [index, mediaId] of mutation.mediaIds.entries()) {
      statements.push(
        deps.db.insert(albumPhoto).select(
          deps.db
            .select({
              albumId: sql<string>`${current.id}`.as('album_id'),
              mediaId: sql<string>`${mediaId}`.as('media_id'),
              caption: sql<string>`''`.as('caption'),
              sortOrder: sql<number>`${mutation.startOrder + index}`.as(
                'sort_order',
              ),
              createdAt: sql<number>`${mutation.createdAt.getTime()}`.as(
                'created_at',
              ),
            })
            .from(album)
            .where(version(current)),
        ),
      );
    }
  } else if (mutation.kind === 'order') {
    for (const [sortOrder, mediaId] of mutation.mediaIds.entries()) {
      statements.push(
        deps.db
          .update(albumPhoto)
          .set({ sortOrder })
          .where(
            and(
              eq(albumPhoto.albumId, current.id),
              eq(albumPhoto.mediaId, mediaId),
              guard,
            ),
          ),
      );
    }
  } else if (mutation.kind === 'caption') {
    statements.push(
      deps.db
        .update(albumPhoto)
        .set({ caption: mutation.caption })
        .where(
          and(
            eq(albumPhoto.albumId, current.id),
            eq(albumPhoto.mediaId, mutation.mediaId),
            guard,
          ),
        ),
    );
  } else {
    statements.push(
      deps.db
        .delete(albumPhoto)
        .where(
          and(
            eq(albumPhoto.albumId, current.id),
            eq(albumPhoto.mediaId, mutation.mediaId),
            guard,
          ),
        ),
    );
  }
  const updateStatement = deps.db
    .update(album)
    .set(changes)
    .where(version(current))
    .returning();
  if (statements.length === 0) return update(deps, current, changes);
  const [first, ...rest] = statements;
  const results = await deps.db.batch([first!, ...rest, updateStatement]);
  const rows = results[results.length - 1] as AlbumRow[];
  return rows[0] ?? null;
}
export async function remove(deps: Deps, current: AlbumRow) {
  const [row] = await deps.db.delete(album).where(version(current)).returning();
  return row ?? null;
}
export function isSlugConstraint(error: unknown): boolean {
  return (
    error instanceof Error &&
    (/UNIQUE constraint failed: album\.slug(?:\s|:|$)/.test(error.message) ||
      (error.cause !== undefined &&
        error.cause !== error &&
        isSlugConstraint(error.cause)))
  );
}
