import { Hono } from 'hono';
import {
  emptySettingsQuerySchema,
  updateSettingsSchema,
  rerenderSettingsSchema,
} from '@fo/shared/schemas/settings';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import { getSettings, rerenderSettings, updateSettings } from './service';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createSettingsRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('admin'),
      validator('query', emptySettingsQuerySchema),
      async (c) => c.json(await getSettings(c.var.deps, c.var.user!)),
    )
    .post(
      '/rerender',
      requireRole('admin'),
      validator('query', emptySettingsQuerySchema),
      validator('json', rerenderSettingsSchema),
      async (c) => c.json(await rerenderSettings(c.var.deps, c.var.user!)),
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
