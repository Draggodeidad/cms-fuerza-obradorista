import { siteSettings } from '@fo/db';
import { and, eq } from 'drizzle-orm';
import type { Deps } from '../../env';

export type SettingsRow = typeof siteSettings.$inferSelect;
export type SettingsChanges = Omit<typeof siteSettings.$inferInsert, 'id'>;

export async function get(deps: Deps): Promise<SettingsRow | null> {
  const [row] = await deps.db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);
  return row ?? null;
}

export async function update(
  deps: Deps,
  expected: Date,
  changes: SettingsChanges,
): Promise<SettingsRow | null> {
  const [row] = await deps.db
    .update(siteSettings)
    .set(changes)
    .where(and(eq(siteSettings.id, 1), eq(siteSettings.updatedAt, expected)))
    .returning();
  return row ?? null;
}
