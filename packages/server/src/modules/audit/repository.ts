import { auditLog } from '@fo/db';
import type { AuditQuery } from '@fo/shared/schemas/audit';
import { and, count, desc, eq, gte, lte } from 'drizzle-orm';
import type { Deps } from '../../env';

export async function insert(
  deps: Deps,
  entry: typeof auditLog.$inferInsert,
): Promise<void> {
  await deps.db.insert(auditLog).values(entry);
}

function filters(query: AuditQuery) {
  return and(
    query.userId === undefined ? undefined : eq(auditLog.userId, query.userId),
    query.action === undefined ? undefined : eq(auditLog.action, query.action),
    query.entityType === undefined
      ? undefined
      : eq(auditLog.entityType, query.entityType),
    query.entityId === undefined
      ? undefined
      : eq(auditLog.entityId, query.entityId),
    query.from === undefined
      ? undefined
      : gte(auditLog.createdAt, new Date(query.from)),
    query.to === undefined
      ? undefined
      : lte(auditLog.createdAt, new Date(query.to)),
  );
}

export function list(deps: Deps, query: AuditQuery) {
  return deps.db
    .select()
    .from(auditLog)
    .where(filters(query))
    .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);
}

export async function total(deps: Deps, query: AuditQuery): Promise<number> {
  const [row] = await deps.db
    .select({ total: count() })
    .from(auditLog)
    .where(filters(query));
  return row!.total;
}
