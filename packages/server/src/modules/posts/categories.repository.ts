import { category } from '@fo/db';
import { and, asc, eq } from 'drizzle-orm';
import type { Deps } from '../../env';

export function list(deps: Deps) {
  return deps.db
    .select()
    .from(category)
    .orderBy(asc(category.sortOrder), asc(category.id));
}
export async function get(deps: Deps, id: string) {
  const [row] = await deps.db
    .select()
    .from(category)
    .where(eq(category.id, id))
    .limit(1);
  return row ?? null;
}
export async function rename(
  deps: Deps,
  id: string,
  expected: Date,
  name: string,
  updatedAt: Date,
) {
  const [row] = await deps.db
    .update(category)
    .set({ name, updatedAt })
    .where(and(eq(category.id, id), eq(category.updatedAt, expected)))
    .returning();
  return row ?? null;
}
