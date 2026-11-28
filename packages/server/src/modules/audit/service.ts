import type { AuditAction, AuditEntityType } from '@fo/shared/enums';
import { uuidv7 } from '@fo/shared/ids';
import type { Deps } from '../../env';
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
