import { Hono } from 'hono';
import {
  categoryParamsSchema,
  createPostSchema,
  emptyPostsQuerySchema,
  postParamsSchema,
  postTransitionBodySchema,
  postsQuerySchema,
  renameCategorySchema,
  rerenderPostsSchema,
  updatePostSchema,
} from '@fo/shared/schemas/posts';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import { listCategories, renameCategory } from './categories.service';
import {
  createPost,
  deletePost,
  getPost,
  listPosts,
  rerenderPosts,
  transitionPost,
  updatePost,
} from './service';

export function createPostsRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('editor'),
      validator('query', postsQuerySchema),
      async (c) =>
        c.json(await listPosts(c.var.deps, c.var.user!, c.req.valid('query'))),
    )
    .post(
      '/',
      requireRole('editor'),
      validator('query', emptyPostsQuerySchema),
      validator('json', createPostSchema),
      async (c) =>
        c.json(
          await createPost(c.var.deps, c.var.user!, c.req.valid('json')),
          201,
        ),
    )
    .post(
      '/rerender',
      requireRole('editor'),
      validator('query', emptyPostsQuerySchema),
      validator('json', rerenderPostsSchema),
      async (c) =>
        c.json(
          await rerenderPosts(c.var.deps, c.var.user!, c.req.valid('json')),
        ),
    )
    .get(
      '/:id',
      requireRole('editor'),
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      async (c) =>
        c.json(await getPost(c.var.deps, c.var.user!, c.req.valid('param').id)),
    )
    .patch(
      '/:id',
      requireRole('editor'),
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', updatePostSchema),
      async (c) =>
        c.json(
          await updatePost(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
          ),
        ),
    )
    .post(
      '/:id/publish',
      requireRole('editor'),
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', postTransitionBodySchema),
      async (c) =>
        c.json(
          await transitionPost(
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
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', postTransitionBodySchema),
      async (c) =>
        c.json(
          await transitionPost(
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
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', postTransitionBodySchema),
      async (c) =>
        c.json(
          await transitionPost(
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
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', postTransitionBodySchema),
      async (c) =>
        c.json(
          await transitionPost(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            'restore',
          ),
        ),
    )
    .delete(
      '/:id',
      requireRole('admin'),
      validator('param', postParamsSchema),
      validator('query', emptyPostsQuerySchema),
      async (c) => {
        await deletePost(c.var.deps, c.var.user!, c.req.valid('param').id);
        return c.body(null, 204);
      },
    );
}
export function createCategoriesRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('editor'),
      validator('query', emptyPostsQuerySchema),
      async (c) => c.json(await listCategories(c.var.deps, c.var.user!)),
    )
    .patch(
      '/:id',
      requireRole('admin'),
      validator('param', categoryParamsSchema),
      validator('query', emptyPostsQuerySchema),
      validator('json', renameCategorySchema),
      async (c) =>
        c.json(
          await renameCategory(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
          ),
        ),
    );
}
