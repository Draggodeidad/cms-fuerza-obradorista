import { Hono } from 'hono';
import {
  categoryParamsSchema,
  createPostSchema,
  emptyPostsQuerySchema,
  postParamsSchema,
  postsQuerySchema,
  renameCategorySchema,
  updatePostSchema,
} from '@fo/shared/schemas/posts';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import { listCategories, renameCategory } from './categories.service';
import { createPost, getPost, listPosts, updatePost } from './service';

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
