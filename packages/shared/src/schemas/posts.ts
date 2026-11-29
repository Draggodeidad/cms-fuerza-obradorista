import { z } from 'zod';
import { contentDocumentSchema, type ContentDocument } from '../content/schema';
import { isoDateSchema, type MediaItem, type UserSummary } from '../dto';
import { postStatusSchema, type PostStatus } from '../enums';
import { uuidSchema } from '../ids';
import { paginationQuerySchema } from '../pagination';

export const emptyPostsQuerySchema = z.object({}).strict();
export const postTransitionBodySchema = z.object({}).strict();
export type PostTransition = 'publish' | 'unpublish' | 'archive' | 'restore';
export interface PublishRequirement {
  field:
    | 'title'
    | 'excerpt'
    | 'categoryId'
    | 'coverMediaId'
    | 'cover.altText'
    | 'contentJson.images.altText';
  mediaId?: string;
}
export const postParamsSchema = z.object({ id: uuidSchema }).strict();
// Fixed seed identifiers predate UUID v7 (see the common API conventions).
export const categoryIdSchema = z.string().trim().min(1).max(100);
export const categoryParamsSchema = z.object({ id: categoryIdSchema }).strict();
export const postsQuerySchema = paginationQuerySchema
  .extend({
    q: z.string().trim().max(200).optional(),
    status: postStatusSchema.optional(),
    category: categoryIdSchema.optional(),
  })
  .strict();

const editableFields = {
  title: z.string().trim().max(300),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Usa letras minúsculas sin acentos, números y guiones.',
    ),
  excerpt: z.string().trim().max(2000),
  contentJson: contentDocumentSchema,
  coverMediaId: uuidSchema.nullable(),
  categoryId: categoryIdSchema,
  isFeatured: z.boolean(),
  seoTitle: z.string().trim().max(300).nullable(),
  seoDescription: z.string().trim().max(2000).nullable(),
};
export const createPostSchema = z.object(editableFields).partial().strict();
// Missing concurrency tokens are handled as EDIT_CONFLICT by the service.
export const updatePostSchema = createPostSchema.extend({
  updatedAt: isoDateSchema.optional(),
  publishedAt: isoDateSchema.optional(),
});
export const renameCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    updatedAt: isoDateSchema.optional(),
  })
  .strict();

export type PostsQuery = z.infer<typeof postsQuerySchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type RenameCategoryInput = z.infer<typeof renameCategorySchema>;
export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: PostStatus;
  isFeatured: boolean;
  cover: MediaItem | null;
  category: CategoryItem;
  author: UserSummary | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface PostDetail extends PostSummary {
  contentJson: ContentDocument;
  contentHtml: string;
  coverMediaId: string | null;
  categoryId: string;
  authorId: string | null;
  updatedBy: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export const rerenderPostsSchema = z
  .object({
    ids: z
      .array(uuidSchema)
      .min(1)
      .max(50)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        'No repitas las notas que deseas actualizar.',
      ),
  })
  .strict();
export type RerenderPostsInput = z.infer<typeof rerenderPostsSchema>;
export interface RerenderPostsResult {
  updated: { id: string; updatedAt: string }[];
  skipped: string[];
}
