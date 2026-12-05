import { category, post, postSlugRedirect } from '@fo/db';
import { and, asc, count, desc, eq, ne, type SQL } from 'drizzle-orm';
import type { Deps } from '../../env';

const summaryColumns = {
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  coverMediaId: post.coverMediaId,
  categoryId: post.categoryId,
  categorySlug: category.slug,
  categoryName: category.name,
  isFeatured: post.isFeatured,
  publishedAt: post.publishedAt,
  updatedAt: post.updatedAt,
};

export function listCategories(deps: Deps) {
  return deps.db
    .select({ slug: category.slug, name: category.name })
    .from(category)
    .orderBy(asc(category.sortOrder), asc(category.id));
}

export function listPublishedPosts(
  deps: Deps,
  options: {
    limit: number;
    offset?: number;
    categorySlug?: string | undefined;
    featured?: boolean;
    categoryId?: string;
    excludeSlug?: string;
  },
) {
  return deps.db
    .select(summaryColumns)
    .from(post)
    .innerJoin(category, eq(post.categoryId, category.id))
    .where(publishedFilter(options))
    .orderBy(desc(post.publishedAt), desc(post.id))
    .limit(options.limit)
    .offset(options.offset ?? 0);
}

function publishedFilter(options: {
  categorySlug?: string | undefined;
  featured?: boolean;
  categoryId?: string;
  excludeSlug?: string;
}): SQL | undefined {
  return and(
    eq(post.status, 'published'),
    options.categorySlug === undefined
      ? undefined
      : eq(category.slug, options.categorySlug),
    options.featured === undefined
      ? undefined
      : eq(post.isFeatured, options.featured),
    options.categoryId === undefined
      ? undefined
      : eq(post.categoryId, options.categoryId),
    options.excludeSlug === undefined
      ? undefined
      : ne(post.slug, options.excludeSlug),
  );
}

export async function countPublishedPosts(deps: Deps, categorySlug?: string) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(post)
    .innerJoin(category, eq(post.categoryId, category.id))
    .where(publishedFilter({ categorySlug }));
  return row!.total;
}

export async function getPublishedPostBySlug(deps: Deps, slug: string) {
  const [row] = await deps.db
    .select({
      ...summaryColumns,
      contentHtml: post.contentHtml,
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
    })
    .from(post)
    .innerJoin(category, eq(post.categoryId, category.id))
    .where(and(eq(post.status, 'published'), eq(post.slug, slug)))
    .limit(1);
  return row ?? null;
}

export async function getPublishedRedirect(deps: Deps, oldSlug: string) {
  const [row] = await deps.db
    .select({ slug: post.slug })
    .from(postSlugRedirect)
    .innerJoin(post, eq(postSlugRedirect.postId, post.id))
    .where(
      and(eq(post.status, 'published'), eq(postSlugRedirect.oldSlug, oldSlug)),
    )
    .limit(1);
  return row ?? null;
}

export function listPublishedSitemapPosts(deps: Deps) {
  return deps.db
    .select({ slug: post.slug, updatedAt: post.updatedAt })
    .from(post)
    .where(eq(post.status, 'published'))
    .orderBy(desc(post.publishedAt), desc(post.id));
}

export function listPublishedRssPosts(deps: Deps) {
  return deps.db
    .select({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
    })
    .from(post)
    .where(eq(post.status, 'published'))
    .orderBy(desc(post.publishedAt), desc(post.id))
    .limit(20);
}
