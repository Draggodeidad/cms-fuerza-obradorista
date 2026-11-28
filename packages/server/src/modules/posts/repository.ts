import { category, post, postSlugRedirect, user } from '@fo/db';
import { and, count, desc, eq, ne, sql } from 'drizzle-orm';
import type { PostsQuery } from '@fo/shared/schemas/posts';
import type { Deps } from '../../env';

export type PostRow = typeof post.$inferSelect;
export type PostInsert = typeof post.$inferInsert;
export type PostChanges = {
  [Key in keyof Omit<PostInsert, 'id' | 'createdAt'>]?:
    PostInsert[Key] | undefined;
};

function filters(query: PostsQuery) {
  return and(
    query.status === undefined ? undefined : eq(post.status, query.status),
    query.category === undefined
      ? undefined
      : eq(post.categoryId, query.category),
    !query.q
      ? undefined
      : sql`(instr(lower(${post.title}), lower(${query.q})) > 0 OR instr(lower(${post.excerpt}), lower(${query.q})) > 0)`,
  );
}
export function list(deps: Deps, query: PostsQuery) {
  return deps.db
    .select()
    .from(post)
    .where(filters(query))
    .orderBy(desc(post.updatedAt), desc(post.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
}
export async function total(deps: Deps, query: PostsQuery) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(post)
    .where(filters(query));
  return row!.total;
}
export async function get(deps: Deps, id: string) {
  const [row] = await deps.db
    .select()
    .from(post)
    .where(eq(post.id, id))
    .limit(1);
  return row ?? null;
}
export async function getAuthor(deps: Deps, id: string) {
  // Cross-module access authorized for this read-only summary by dispatch T10.
  const [row] = await deps.db
    .select({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, id))
    .limit(1);
  return row ?? null;
}
export async function getCategory(deps: Deps, id: string) {
  const [row] = await deps.db
    .select()
    .from(category)
    .where(eq(category.id, id))
    .limit(1);
  return row ?? null;
}
export async function slugExists(deps: Deps, slug: string, excludeId?: string) {
  const [active, redirects] = await Promise.all([
    deps.db
      .select({ id: post.id })
      .from(post)
      .where(
        and(
          eq(post.slug, slug),
          excludeId ? ne(post.id, excludeId) : undefined,
        ),
      )
      .limit(1),
    deps.db
      .select({ id: postSlugRedirect.postId })
      .from(postSlugRedirect)
      .where(eq(postSlugRedirect.oldSlug, slug))
      .limit(1),
  ]);
  return active.length > 0 || redirects.length > 0;
}
export async function insert(deps: Deps, values: PostInsert) {
  const [row] = await deps.db.insert(post).values(values).returning();
  return row!;
}
export async function update(
  deps: Deps,
  current: PostRow,
  changes: PostChanges,
) {
  const condition = and(
    eq(post.id, current.id),
    eq(post.updatedAt, current.updatedAt),
  );
  const statement = deps.db
    .update(post)
    .set(changes)
    .where(condition)
    .returning();
  if (
    current.status === 'published' &&
    changes.slug !== undefined &&
    changes.slug !== current.slug
  ) {
    // D1 batch is atomic. Both statements use the same concurrency predicate;
    // a losing writer inserts no redirect and cannot modify the post.
    const [, rows] = await deps.db.batch([
      deps.db
        .insert(postSlugRedirect)
        .select(
          deps.db
            .select({
              oldSlug: post.slug,
              postId: post.id,
              createdAt: sql<number>`${changes.updatedAt!.getTime()}`.as(
                'created_at',
              ),
            })
            .from(post)
            .where(condition),
        )
        .onConflictDoNothing(),
      statement,
    ]);
    return rows[0] ?? null;
  }
  const [row] = await statement;
  return row ?? null;
}

export async function transition(
  deps: Deps,
  current: PostRow,
  changes: PostChanges,
) {
  // Compare the state AND snapshot: publishing must not validate stale content.
  const [row] = await deps.db
    .update(post)
    .set(changes)
    .where(
      and(
        eq(post.id, current.id),
        eq(post.status, current.status),
        eq(post.updatedAt, current.updatedAt),
      ),
    )
    .returning();
  return row ?? null;
}

export async function remove(deps: Deps, id: string) {
  // FK ON DELETE CASCADE removes redirects; media rows and R2 stay untouched.
  const [row] = await deps.db
    .delete(post)
    .where(eq(post.id, id))
    .returning({ id: post.id });
  return row ?? null;
}
/** Identify only the post slug constraint, preserving unrelated DB failures. */
export function isSlugConstraint(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    /UNIQUE constraint failed: post\.slug(?:\s|:|$)/.test(error.message) ||
    (error.cause !== undefined &&
      error.cause !== error &&
      isSlugConstraint(error.cause))
  );
}
