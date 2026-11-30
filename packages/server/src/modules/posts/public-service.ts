import { isoDate } from '@fo/shared/dto';
import {
  publicPostsQuerySchema,
  publicSlugSchema,
  type PublicCategory,
  type PublicPostResult,
  type PublicPostsQuery,
  type PublicPostSummary,
  type RssItem,
  type SitemapEntry,
} from '@fo/shared/schemas/public';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type { Deps } from '../../env';
import { getPublicMediaByIds } from '../../public/media';
import * as repository from './public-repository';

type PostRow = Awaited<
  ReturnType<typeof repository.listPublishedPosts>
>[number];

async function toSummaries(
  deps: Deps,
  rows: PostRow[],
): Promise<PublicPostSummary[]> {
  const images = await getPublicMediaByIds(
    deps,
    rows.map((row) => row.coverMediaId),
  );
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    cover:
      row.coverMediaId === null ? null : (images.get(row.coverMediaId) ?? null),
    category: { slug: row.categorySlug, name: row.categoryName },
    isFeatured: row.isFeatured,
    // The published-only repository is backed by post_published_at_check.
    publishedAt: isoDate(row.publishedAt!),
    updatedAt: isoDate(row.updatedAt),
  }));
}

export async function listCategories(deps: Deps): Promise<PublicCategory[]> {
  return repository.listCategories(deps);
}

export async function listPublishedPosts(
  deps: Deps,
  input: PublicPostsQuery = {},
): Promise<PaginatedResponse<PublicPostSummary>> {
  const { page, categorySlug } = publicPostsQuerySchema.parse(input);
  const [rows, total] = await Promise.all([
    repository.listPublishedPosts(deps, {
      limit: 12,
      offset: (page - 1) * 12,
      categorySlug,
    }),
    repository.countPublishedPosts(deps, categorySlug),
  ]);
  return { items: await toSummaries(deps, rows), page, pageSize: 12, total };
}

export async function getHomePosts(deps: Deps) {
  const [featuredRows, recentRows] = await Promise.all([
    repository.listPublishedPosts(deps, { limit: 1, featured: true }),
    repository.listPublishedPosts(deps, { limit: 6 }),
  ]);
  const summaries = await toSummaries(deps, [...featuredRows, ...recentRows]);
  return {
    featuredPost: featuredRows.length ? summaries[0]! : null,
    recentPosts: summaries.slice(featuredRows.length),
  };
}

export async function getPostBySlug(
  deps: Deps,
  input: string,
): Promise<PublicPostResult> {
  const slug = publicSlugSchema.parse(input);
  const row = await repository.getPublishedPostBySlug(deps, slug);
  if (!row) {
    const redirect = await repository.getPublishedRedirect(deps, slug);
    return redirect ? { kind: 'redirect', slug: redirect.slug } : null;
  }
  const relatedRows = await repository.listPublishedPosts(deps, {
    limit: 3,
    categoryId: row.categoryId,
    excludeSlug: slug,
  });
  const [summary, ...related] = await toSummaries(deps, [row, ...relatedRows]);
  return {
    kind: 'post',
    post: {
      ...summary!,
      contentHtml: row.contentHtml,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
    },
    related,
  };
}

export async function listSitemapEntries(deps: Deps): Promise<SitemapEntry[]> {
  return (await repository.listPublishedSitemapPosts(deps)).map((row) => ({
    url: new URL(
      `/notas/${encodeURIComponent(row.slug)}`,
      deps.env.PUBLIC_SITE_URL,
    ).href,
    lastmod: isoDate(row.updatedAt),
  }));
}

export async function listRssItems(deps: Deps): Promise<RssItem[]> {
  return (await repository.listPublishedRssPosts(deps)).map((row) => ({
    url: new URL(
      `/notas/${encodeURIComponent(row.slug)}`,
      deps.env.PUBLIC_SITE_URL,
    ).href,
    title: row.title,
    description: row.excerpt,
    publishedAt: isoDate(row.publishedAt!),
    updatedAt: isoDate(row.updatedAt),
  }));
}
