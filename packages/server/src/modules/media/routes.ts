import { Hono } from 'hono';
import type { AppEnv } from '../../env';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createMediaRoutes() {
  return new Hono<AppEnv>();
}

export function createPublicMediaRoutes() {
  return new Hono<AppEnv>();
}
