import { user } from '@fo/db';
import { and, count, desc, eq, sql } from 'drizzle-orm';
import type { UsersQuery } from '@fo/shared/schemas/users';
import type { Deps } from '../../env';

export type UserRow = typeof user.$inferSelect;
function filters(query: UsersQuery) {
  return and(
    query.role === undefined ? undefined : eq(user.role, query.role),
    query.banned === undefined ? undefined : eq(user.banned, query.banned),
    !query.q
      ? undefined
      : sql`(instr(lower(${user.name}), lower(${query.q})) > 0 OR instr(lower(${user.email}), lower(${query.q})) > 0)`,
  );
}
export function list(deps: Deps, query: UsersQuery) {
  return deps.db
    .select()
    .from(user)
    .where(filters(query))
    .orderBy(desc(user.createdAt), desc(user.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
}
export async function total(deps: Deps, query: UsersQuery) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(user)
    .where(filters(query));
  return row!.total;
}
export async function get(deps: Deps, id: string) {
  const [row] = await deps.db
    .select()
    .from(user)
    .where(eq(user.id, id))
    .limit(1);
  return row ?? null;
}
export async function activeAdminCount(deps: Deps) {
  const [row] = await deps.db
    .select({ total: count() })
    .from(user)
    .where(and(eq(user.role, 'admin'), eq(user.banned, false)));
  return row!.total;
}

// The predicate and the mutation execute in one SQLite statement. A separate
// COUNT followed by Better Auth's unconditional UPDATE cannot protect against
// two admins simultaneously demoting/blocking each other.
export async function guardedRemoval(
  deps: Deps,
  id: string,
  changes: Pick<
    Partial<UserRow>,
    'role' | 'banned' | 'banReason' | 'banExpires' | 'updatedAt'
  >,
) {
  const [row] = await deps.db
    .update(user)
    .set(changes)
    .where(
      and(
        eq(user.id, id),
        sql`(${user.role} <> 'admin' OR ${user.banned} = 1 OR (SELECT count(*) FROM user WHERE role = 'admin' AND banned = 0) > 1)`,
      ),
    )
    .returning();
  return row ?? null;
}
