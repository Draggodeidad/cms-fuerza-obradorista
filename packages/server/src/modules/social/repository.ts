import { socialLink } from '@fo/db';
import { asc, count, eq, max, sql } from 'drizzle-orm';
import type { SocialQuery } from '@fo/shared/schemas/social';
import type { Deps } from '../../env';

export type SocialLinkRow = typeof socialLink.$inferSelect;
type SocialLinkInsert = typeof socialLink.$inferInsert;

export function list(deps: Deps, query: SocialQuery) {
  return deps.db
    .select()
    .from(socialLink)
    .orderBy(asc(socialLink.sortOrder), asc(socialLink.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
}

export async function total(deps: Deps) {
  const [row] = await deps.db.select({ value: count() }).from(socialLink);
  return row?.value ?? 0;
}

export async function nextOrder(deps: Deps) {
  const [row] = await deps.db
    .select({ value: max(socialLink.sortOrder) })
    .from(socialLink);
  return (row?.value ?? -1) + 1;
}

export function insert(deps: Deps, row: SocialLinkInsert) {
  return deps.db.insert(socialLink).values(row).returning();
}

export function update(
  deps: Deps,
  id: string,
  values: Partial<SocialLinkInsert>,
) {
  return deps.db
    .update(socialLink)
    .set(values)
    .where(eq(socialLink.id, id))
    .returning();
}

export function remove(deps: Deps, id: string) {
  return deps.db.delete(socialLink).where(eq(socialLink.id, id)).returning();
}

export async function listIds(deps: Deps) {
  const rows = await deps.db.select({ id: socialLink.id }).from(socialLink);
  return rows.map((row) => row.id);
}

export function reorder(deps: Deps, ids: string[], updatedAt: Date) {
  const order = sql`json_each(${JSON.stringify(ids)})`;
  return deps.db
    .update(socialLink)
    .set({ sortOrder: sql`CAST(ordering.key AS INTEGER)`, updatedAt })
    .from(sql`${order} AS ordering`)
    .where(sql`${socialLink.id} = ordering.value`)
    .returning({ id: socialLink.id });
}
