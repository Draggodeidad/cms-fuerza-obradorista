import { isoDate } from '@fo/shared/dto';
import type { PaginatedResponse } from '@fo/shared/pagination';
import {
  publicPageQuerySchema,
  publicSlugSchema,
  type PublicAlbum,
  type PublicAlbumSummary,
  type PublicMedia,
  type PublicPageQuery,
  type SitemapEntry,
} from '@fo/shared/schemas/public';
import type { Deps } from '../../env';
import { getPublicMediaByIds } from '../../public/media';
import * as repository from './public-repository';

type AlbumRow = Awaited<
  ReturnType<typeof repository.listPublishedAlbums>
>[number];

function toSummary(
  row: AlbumRow,
  images: Map<string, PublicMedia>,
): PublicAlbumSummary {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    cover:
      row.coverMediaId === null ? null : (images.get(row.coverMediaId) ?? null),
    eventDate: row.eventDate === null ? null : isoDate(row.eventDate),
    location: row.location,
    publishedAt: isoDate(row.publishedAt!),
    updatedAt: isoDate(row.updatedAt),
  };
}

async function toSummaries(deps: Deps, rows: AlbumRow[]) {
  const images = await getPublicMediaByIds(
    deps,
    rows.map((row) => row.coverMediaId),
  );
  return rows.map((row) => toSummary(row, images));
}

export async function listPublishedAlbums(
  deps: Deps,
  input: PublicPageQuery = {},
): Promise<PaginatedResponse<PublicAlbumSummary>> {
  const { page } = publicPageQuerySchema.parse(input);
  const [rows, total] = await Promise.all([
    repository.listPublishedAlbums(deps, 12, (page - 1) * 12),
    repository.countPublishedAlbums(deps),
  ]);
  return { items: await toSummaries(deps, rows), page, pageSize: 12, total };
}

export async function getLatestAlbums(
  deps: Deps,
): Promise<PublicAlbumSummary[]> {
  return toSummaries(deps, await repository.listPublishedAlbums(deps, 6));
}

export async function getAlbumBySlug(
  deps: Deps,
  input: string,
): Promise<PublicAlbum | null> {
  const slug = publicSlugSchema.parse(input);
  const row = await repository.getPublishedAlbumBySlug(deps, slug);
  if (!row) return null;
  const photos = await repository.listPublishedAlbumPhotos(deps, row.id);
  const images = await getPublicMediaByIds(deps, [
    row.coverMediaId,
    ...photos.map((photo) => photo.mediaId),
  ]);
  return {
    ...toSummary(row, images),
    photos: photos.map((photo) => ({
      // The FK cascades deleted media out of album_photo.
      media: images.get(photo.mediaId)!,
      caption: photo.caption,
      sortOrder: photo.sortOrder,
    })),
  };
}

export async function listSitemapEntries(deps: Deps): Promise<SitemapEntry[]> {
  return (await repository.listPublishedSitemapAlbums(deps)).map((row) => ({
    url: new URL(
      `/galeria/${encodeURIComponent(row.slug)}`,
      deps.env.PUBLIC_SITE_URL,
    ).href,
    lastmod: isoDate(row.updatedAt),
  }));
}
