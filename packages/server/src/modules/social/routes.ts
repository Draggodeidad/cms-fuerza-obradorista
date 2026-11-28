import { Hono } from 'hono';
import type { AppEnv } from '../../env';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createSocialRoutes() {
  return new Hono<AppEnv>();
}
