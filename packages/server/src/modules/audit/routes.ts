import { Hono } from 'hono';
import { auditQuerySchema } from '@fo/shared/schemas/audit';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import { listAuditLog } from './service';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createAuditRoutes() {
  return new Hono<AppEnv>().get(
    '/',
    requireRole('admin'),
    validator('query', auditQuerySchema),
    async (c) =>
      c.json(await listAuditLog(c.var.deps, c.var.user!, c.req.valid('query'))),
  );
}
