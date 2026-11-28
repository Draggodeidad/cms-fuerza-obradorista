import { album, albumPhoto } from '@fo/db';
import { and, asc, count, desc, eq } from 'drizzle-orm';
import type { Deps } from '../../env';

const summaryColumns = {
  slug: album.slug,
  title: album.title,
  description: album.description,
  coverMediaId: album.coverMediaId,
  eventDate: album.eventDate,
  location: album.location,
  publishedAt: album.publishedAt,
  updatedAt: album.updatedAt,
};

export function listPublishedAlbums(deps: Deps, limit: number, offset = 0) {
  return deps.db
    .select(summaryColumns)
    .from(album)
    .where(eq(album.status, 'published'))
    .orderBy(desc(album.publishedAt), desc(album.id))
    .limit(limit)
    .offset(offset);
}

export async function countPublishedAlbums(deps: Deps) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(album)
    .where(eq(album.status, 'published'));
  return row!.total;
}

export async function getPublishedAlbumBySlug(deps: Deps, slug: string) {
  const [row] = await deps.db
    .select({ ...summaryColumns, id: album.id })
    .from(album)
    .where(and(eq(album.status, 'published'), eq(album.slug, slug)))
    .limit(1);
  return row ?? null;
}

export function listPublishedAlbumPhotos(deps: Deps, albumId: string) {
  return deps.db
    .select({
      mediaId: albumPhoto.mediaId,
      caption: albumPhoto.caption,
      sortOrder: albumPhoto.sortOrder,
    })
    .from(albumPhoto)
    .innerJoin(album, eq(albumPhoto.albumId, album.id))
    .where(and(eq(album.status, 'published'), eq(album.id, albumId)))
    .orderBy(asc(albumPhoto.sortOrder), asc(albumPhoto.mediaId));
}

export function listPublishedSitemapAlbums(deps: Deps) {
  return deps.db
    .select({ slug: album.slug, updatedAt: album.updatedAt })
    .from(album)
    .where(eq(album.status, 'published'))
    .orderBy(desc(album.publishedAt), desc(album.id));
}
