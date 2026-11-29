import { auditLog } from '@fo/db';
import type { AuditQuery } from '@fo/shared/schemas/audit';
import { and, count, desc, eq, gte, lte, sql } from 'drizzle-orm';
import type { Deps } from '../../env';

export function insert(
  deps: Deps,
  entry: typeof auditLog.$inferSelect,
  onlyIfChanged = false,
) {
  if (!onlyIfChanged) return deps.db.insert(auditLog).values(entry);

  // No entity FROM: the decisive mutation may have just deleted its row.
  // sql.param retains the column's timestamp_ms encoder for INSERT SELECT.
  return deps.db.insert(auditLog).select(
    deps.db
      .select({
        id: sql<string>`${entry.id}`.as('id'),
        userId: sql<string | null>`${entry.userId}`.as('user_id'),
        userEmail: sql<string | null>`${entry.userEmail}`.as('user_email'),
        action: sql<typeof entry.action>`${entry.action}`.as('action'),
        entityType: sql<typeof entry.entityType>`${entry.entityType}`.as(
          'entity_type',
        ),
        entityId: sql<string | null>`${entry.entityId}`.as('entity_id'),
        summary: sql<string | null>`${entry.summary}`.as('summary'),
        metadata: sql<string | null>`${entry.metadata}`.as('metadata'),
        ipAddress: sql<string | null>`${entry.ipAddress}`.as('ip_address'),
        createdAt:
          sql<Date>`${sql.param(entry.createdAt, auditLog.createdAt)}`.as(
            'created_at',
          ),
      })
      .from(sql`(SELECT 1)`)
      .where(sql`changes() > 0`),
  );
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
