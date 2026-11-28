import { sql } from 'drizzle-orm';
import { customType } from 'drizzle-orm/sqlite-core';

export const nowMilliseconds = sql`(CAST(strftime('%s', 'now') AS INTEGER) * 1000)`;

// SQLite compares email addresses case-insensitively, including the unique index.
export const caseInsensitiveText = customType<{
  data: string;
  driverData: string;
}>({
  dataType: () => 'text COLLATE NOCASE',
});
