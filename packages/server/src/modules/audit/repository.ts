import { auditLog } from '@fo/db';
import type { Deps } from '../../env';

export async function insert(
  deps: Deps,
  entry: typeof auditLog.$inferInsert,
): Promise<void> {
  await deps.db.insert(auditLog).values(entry);
}
