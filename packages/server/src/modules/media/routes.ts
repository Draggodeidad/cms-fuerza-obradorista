import { MAX_UPLOAD_BYTES } from '@fo/shared/limits';
import {
  mediaParamsSchema,
  mediaQuerySchema,
  mediaUploadSchema,
  mediaPatchSchema,
  emptyMediaQuerySchema,
  publicMediaParamsSchema,
} from '@fo/shared/schemas/media';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { AppError } from '../../http/errors';
import { validator } from '../../http/validator';
import * as service from './service';

export function createMediaRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('editor'),
      validator('query', mediaQuerySchema),
      async (c) =>
        c.json(
          await service.listMedia(
            c.var.deps,
            c.var.user!,
            c.req.valid('query'),
          ),
        ),
    )
    .post(
      '/',
      requireRole('editor'),
      // Reject unbounded bodies before Hono's multipart parser buffers them.
      // 64 KiB accommodates boundaries and the bounded metadata fields.
      bodyLimit({
        maxSize: 2 * MAX_UPLOAD_BYTES + 64 * 1024,
        onError: () => {
          throw new AppError('PAYLOAD_TOO_LARGE');
        },
      }),
      validator('query', emptyMediaQuerySchema),
      validator('form', mediaUploadSchema),
      async (c) =>
        c.json(
          await service.uploadMedia(
            c.var.deps,
            c.var.user!,
            c.req.valid('form'),
          ),
          201,
        ),
    )
    .get(
      '/:id',
      requireRole('editor'),
      validator('param', mediaParamsSchema),
      validator('query', emptyMediaQuerySchema),
      async (c) =>
        c.json(
          await service.getMedia(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
          ),
        ),
    )
    .patch(
      '/:id',
      requireRole('editor'),
      validator('param', mediaParamsSchema),
      validator('query', emptyMediaQuerySchema),
      validator('json', mediaPatchSchema),
      async (c) =>
        c.json(
          await service.patchMedia(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
          ),
        ),
    )
    .get(
      '/:id/usage',
      requireRole('editor'),
      validator('param', mediaParamsSchema),
      validator('query', emptyMediaQuerySchema),
      async (c) =>
        c.json(
          await service.getMediaUsage(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
          ),
        ),
    )
    .delete(
      '/:id',
      requireRole('admin'),
      validator('param', mediaParamsSchema),
      validator('query', emptyMediaQuerySchema),
      async (c) => {
        await service.deleteMedia(
          c.var.deps,
          c.var.user!,
          c.req.valid('param').id,
        );
        return c.body(null, 204);
      },
    );
}

export function createPublicMediaRoutes() {
  // A named catch-all gives validator('param') the complete nested object path.
  return new Hono<AppEnv>().get(
    '/:key{.+}',
    validator('param', publicMediaParamsSchema),
    validator('query', emptyMediaQuerySchema),
    async (c) => {
      const object = await service.getPublicMedia(
        c.var.deps,
        c.req.valid('param').key,
      );
      return c.body(object.body, 200, Object.fromEntries(object.headers));
    },
  );
}
