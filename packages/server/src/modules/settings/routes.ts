import { Hono } from 'hono';
import {
  emptySettingsQuerySchema,
  updateSettingsSchema,
} from '@fo/shared/schemas/settings';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import { getSettings, updateSettings } from './service';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createSettingsRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('admin'),
      validator('query', emptySettingsQuerySchema),
      async (c) => c.json(await getSettings(c.var.deps, c.var.user!)),
    )
    .put(
      '/',
      requireRole('admin'),
      validator('query', emptySettingsQuerySchema),
      validator('json', updateSettingsSchema),
      async (c) =>
        c.json(
          await updateSettings(c.var.deps, c.var.user!, c.req.valid('json')),
        ),
    );
}
