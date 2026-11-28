import type { AuditAction, AuditEntityType } from '@fo/shared/enums';
import type { AuthUser } from '@fo/shared/auth';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import {
  auditMetadataSchema,
  type AuditLogItem,
  type AuditQuery,
} from '@fo/shared/schemas/audit';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import * as repository from './repository';

export interface AuditEntry {
  userId: string | null;
  // Snapshot supplied by the caller, including login_failed before a user exists.
  userEmail: string | null;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string | null;
  summary?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

/** Append-only; callers must exclude credentials and tokens from metadata. */
export async function record(deps: Deps, entry: AuditEntry): Promise<void> {
  await repository.insert(deps, {
    id: uuidv7(),
    userId: entry.userId,
    userEmail: entry.userEmail,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId ?? null,
    summary: entry.summary ?? null,
    metadata: entry.metadata == null ? null : JSON.stringify(entry.metadata),
    ipAddress: entry.ipAddress ?? null,
    createdAt: deps.now(),
  });
}

export async function listAuditLog(
  deps: Deps,
  actor: AuthUser,
  query: AuditQuery,
): Promise<PaginatedResponse<AuditLogItem>> {
  if (actor.role !== 'admin') throw new AppError('FORBIDDEN');
  const [rows, total] = await Promise.all([
    repository.list(deps, query),
    repository.total(deps, query),
  ]);
  return {
    items: rows.map((row) => ({
      ...row,
      metadata: auditMetadataSchema.parse(
        row.metadata === null ? null : (JSON.parse(row.metadata) as unknown),
      ),
      createdAt: isoDate(row.createdAt),
    })),
    page: query.page,
    pageSize: query.pageSize,
    total,
  };
}
