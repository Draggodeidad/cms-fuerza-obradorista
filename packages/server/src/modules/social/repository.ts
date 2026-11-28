import { socialLink } from '@fo/db';
import { asc, count, eq, max } from 'drizzle-orm';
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

export async function insert(deps: Deps, row: SocialLinkInsert) {
  return deps.db.insert(socialLink).values(row).returning().get();
}

export async function update(
  deps: Deps,
  id: string,
  values: Partial<SocialLinkInsert>,
) {
  return deps.db
    .update(socialLink)
    .set(values)
    .where(eq(socialLink.id, id))
    .returning()
    .get();
}

export async function remove(deps: Deps, id: string) {
  return deps.db
    .delete(socialLink)
    .where(eq(socialLink.id, id))
    .returning()
    .get();
}

export async function listIds(deps: Deps) {
  const rows = await deps.db.select({ id: socialLink.id }).from(socialLink);
  return rows.map((row) => row.id);
}

export async function reorder(deps: Deps, ids: string[], updatedAt: Date) {
  const statements = ids.map((id, sortOrder) =>
    deps.db
      .update(socialLink)
      .set({ sortOrder, updatedAt })
      .where(eq(socialLink.id, id)),
  );
  const [first, ...rest] = statements;
  // D1 batch is atomic; an empty collection has no statements to execute.
  if (first) await deps.db.batch([first, ...rest]);
}
