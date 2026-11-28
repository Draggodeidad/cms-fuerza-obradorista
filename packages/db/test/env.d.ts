import type { D1Migration } from 'cloudflare:test';

declare global {
  namespace Cloudflare {
    interface Env {
      REFERENCE_DB: D1Database;
      TEST_MIGRATIONS: D1Migration[];
      TEST_REFERENCE_SQL: string;
      TEST_SEED_SQL: string;
    }
  }
}
