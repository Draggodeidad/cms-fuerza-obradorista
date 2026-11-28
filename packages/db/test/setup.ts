import { env } from 'cloudflare:workers';
import { applyD1Migrations } from 'cloudflare:test';

export async function executeSqlFile(db: D1Database, source: string) {
  const statements = source
    .replace(/--[^\n]*/g, '')
    .split(/;(?=\s*(?:\n|$))/)
    .map((query) => query.trim())
    .filter(Boolean);
  await db.batch(statements.map((query) => db.prepare(query)));
}

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
await executeSqlFile(env.REFERENCE_DB, env.TEST_REFERENCE_SQL);
