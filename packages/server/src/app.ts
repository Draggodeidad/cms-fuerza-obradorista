import { Hono } from 'hono';
import { authHandler } from './auth/handler';
import { sessionMiddleware } from './auth/session';
import { requireRole } from './auth/require-role';
import { accountGates } from './auth/gates';
import type { AppEnv, Env } from './env';
import { dependencies } from './http/dependencies';
import { onError, notFound, errorBoundary } from './http/errors';
import { logger } from './http/logger';
import { noStore } from './http/no-store';
import { requestId } from './http/request-id';
import { securityHeaders } from './http/security-headers';
import { createUsersRoutes } from './modules/users/routes';
import {
  createMediaRoutes,
  createPublicMediaRoutes,
} from './modules/media/routes';
import {
  createPostsRoutes,
  createCategoriesRoutes,
} from './modules/posts/routes';
import { createAlbumsRoutes } from './modules/albums/routes';
import { createSocialRoutes } from './modules/social/routes';
import { createSettingsRoutes } from './modules/settings/routes';
import { createAuditRoutes } from './modules/audit/routes';

export function createApp() {
  const app = new Hono<AppEnv>();
  app.onError(onError);
  app.notFound(notFound);
  app.use('*', requestId(), logger(), securityHeaders());
  app.use('/api/*', noStore());
  app.use('*', errorBoundary(), dependencies());
  app.use('/api/admin/*', sessionMiddleware());
  app.use('/api/auth/*', sessionMiddleware());
  app.all('/api/auth/*', authHandler);
  app.use('/api/admin/*', requireRole('editor'), accountGates());
  return app
    .get('/api/health', (c) => c.json({ status: 'ok' as const }))
    .route('/api/admin/users', createUsersRoutes())
    .route('/api/admin/media', createMediaRoutes())
    .route('/media', createPublicMediaRoutes())
    .route('/api/admin/posts', createPostsRoutes())
    .route('/api/admin/categories', createCategoriesRoutes())
    .route('/api/admin/albums', createAlbumsRoutes())
    .route('/api/admin/social-links', createSocialRoutes())
    .route('/api/admin/settings', createSettingsRoutes())
    .route('/api/admin/audit-log', createAuditRoutes());
}

export type AppType = ReturnType<typeof createApp>;

let app: AppType | undefined;

export function getApp(): AppType {
  return (app ??= createApp());
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return getApp().fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
