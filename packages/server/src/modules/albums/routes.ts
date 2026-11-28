import { Hono } from 'hono';
import {
  addAlbumPhotosSchema,
  albumMediaIdsSchema,
  albumParamsSchema,
  albumPhotoParamsSchema,
  albumsQuerySchema,
  createAlbumSchema,
  emptyAlbumBodySchema,
  emptyAlbumsQuerySchema,
  updateAlbumPhotoSchema,
  updateAlbumSchema,
} from '@fo/shared/schemas/albums';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import {
  addPhotos,
  createAlbum,
  deleteAlbum,
  getAlbum,
  listAlbums,
  orderPhotos,
  removePhoto,
  transitionAlbum,
  updateAlbum,
  updatePhoto,
} from './service';

export function createAlbumsRoutes() {
  return (
    new Hono<AppEnv>()
      .get(
        '/',
        requireRole('editor'),
        validator('query', albumsQuerySchema),
        async (c) =>
          c.json(
            await listAlbums(c.var.deps, c.var.user!, c.req.valid('query')),
          ),
      )
      .post(
        '/',
        requireRole('editor'),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', createAlbumSchema),
        async (c) =>
          c.json(
            await createAlbum(c.var.deps, c.var.user!, c.req.valid('json')),
            201,
          ),
      )
      .get(
        '/:id',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        async (c) =>
          c.json(
            await getAlbum(c.var.deps, c.var.user!, c.req.valid('param').id),
          ),
      )
      .patch(
        '/:id',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', updateAlbumSchema),
        async (c) =>
          c.json(
            await updateAlbum(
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
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) => {
          await deleteAlbum(c.var.deps, c.var.user!, c.req.valid('param').id);
          return c.body(null, 204);
        },
      )
      .post(
        '/:id/publish',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) =>
          c.json(
            await transitionAlbum(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              'publish',
            ),
          ),
      )
      .post(
        '/:id/unpublish',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) =>
          c.json(
            await transitionAlbum(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              'unpublish',
            ),
          ),
      )
      .post(
        '/:id/archive',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) =>
          c.json(
            await transitionAlbum(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              'archive',
            ),
          ),
      )
      .post(
        '/:id/restore',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) =>
          c.json(
            await transitionAlbum(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              'restore',
            ),
          ),
      )
      .post(
        '/:id/photos',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', addAlbumPhotosSchema),
        async (c) =>
          c.json(
            await addPhotos(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              c.req.valid('json').mediaIds,
            ),
          ),
      )
      // The literal order route must precede the mediaId route.
      .patch(
        '/:id/photos/order',
        requireRole('editor'),
        validator('param', albumParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', albumMediaIdsSchema),
        async (c) =>
          c.json(
            await orderPhotos(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              c.req.valid('json').mediaIds,
            ),
          ),
      )
      .patch(
        '/:id/photos/:mediaId',
        requireRole('editor'),
        validator('param', albumPhotoParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', updateAlbumPhotoSchema),
        async (c) =>
          c.json(
            await updatePhoto(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              c.req.valid('param').mediaId,
              c.req.valid('json').caption,
            ),
          ),
      )
      .delete(
        '/:id/photos/:mediaId',
        requireRole('editor'),
        validator('param', albumPhotoParamsSchema),
        validator('query', emptyAlbumsQuerySchema),
        validator('json', emptyAlbumBodySchema),
        async (c) =>
          c.json(
            await removePhoto(
              c.var.deps,
              c.var.user!,
              c.req.valid('param').id,
              c.req.valid('param').mediaId,
            ),
          ),
      )
  );
}
