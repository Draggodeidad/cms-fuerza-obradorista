import { Hono } from 'hono';
import type { AppEnv } from '../../env';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createSettingsRoutes() {
  return new Hono<AppEnv>();
}
