import { Hono } from 'hono';
import {
  createSocialLinkSchema,
  emptySocialQuerySchema,
  socialOrderSchema,
  socialParamsSchema,
  socialQuerySchema,
  updateSocialLinkSchema,
} from '@fo/shared/schemas/social';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import {
  createSocialLink,
  deleteSocialLink,
  listSocialLinks,
  reorderSocialLinks,
  updateSocialLink,
} from './service';

// Chain endpoint declarations in the return expression to preserve RPC types.
export function createSocialRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('admin'),
      validator('query', socialQuerySchema),
      async (c) =>
        c.json(
          await listSocialLinks(c.var.deps, c.var.user!, c.req.valid('query')),
        ),
    )
    .post(
      '/',
      requireRole('admin'),
      validator('query', emptySocialQuerySchema),
      validator('json', createSocialLinkSchema),
      async (c) =>
        c.json(
          await createSocialLink(c.var.deps, c.var.user!, c.req.valid('json')),
          201,
        ),
    )
    .put(
      '/order',
      requireRole('admin'),
      validator('query', emptySocialQuerySchema),
      validator('json', socialOrderSchema),
      async (c) =>
        c.json(
          await reorderSocialLinks(
            c.var.deps,
            c.var.user!,
            c.req.valid('json').ids,
          ),
        ),
    )
    .patch(
      '/:id',
      requireRole('admin'),
      validator('param', socialParamsSchema),
      validator('query', emptySocialQuerySchema),
      validator('json', updateSocialLinkSchema),
      async (c) =>
        c.json(
          await updateSocialLink(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
          ),
        ),
    )
    .delete(
      '/:id',
      requireRole('admin'),
      validator('param', socialParamsSchema),
      validator('query', emptySocialQuerySchema),
      async (c) => {
        await deleteSocialLink(
          c.var.deps,
          c.var.user!,
          c.req.valid('param').id,
        );
        return c.body(null, 204);
      },
    );
}
