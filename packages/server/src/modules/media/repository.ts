import { media } from '@fo/db';
import { inArray } from 'drizzle-orm';
import type { Deps } from '../../env';

export async function getMediaByIds(deps: Deps, ids: string[]) {
  if (ids.length === 0) return [];
  // Stay within D1's bound-parameter limit for large rich-content documents.
  const rows: (typeof media.$inferSelect)[] = [];
  const unique = [...new Set(ids)];
  for (let offset = 0; offset < unique.length; offset += 100) {
    rows.push(
      ...(await deps.db
        .select()
        .from(media)
        .where(inArray(media.id, unique.slice(offset, offset + 100)))),
    );
  }
  return rows;
}
