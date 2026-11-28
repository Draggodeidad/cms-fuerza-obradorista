import { Hono } from 'hono';
import type { AppEnv } from '../../env';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createPostsRoutes() {
  return new Hono<AppEnv>();
}

// Categories belong to posts (T10); separate router, same module ownership.
export function createCategoriesRoutes() {
  return new Hono<AppEnv>();
}
