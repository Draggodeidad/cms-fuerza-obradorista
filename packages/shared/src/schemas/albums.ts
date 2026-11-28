import { z } from 'zod';
import { isoDateSchema, type MediaItem } from '../dto';
import { albumStatusSchema, type AlbumStatus } from '../enums';
import { uuidSchema } from '../ids';
import { paginationQuerySchema } from '../pagination';

export const emptyAlbumsQuerySchema = z.object({}).strict();
export const emptyAlbumBodySchema = z.object({}).strict();
export const albumParamsSchema = z.object({ id: uuidSchema }).strict();
export const albumPhotoParamsSchema = albumParamsSchema.extend({
  mediaId: uuidSchema,
});
export const albumsQuerySchema = paginationQuerySchema
  .extend({
    q: z.string().trim().max(200).optional(),
    status: albumStatusSchema.optional(),
  })
  .strict();
export const createAlbumSchema = z
  .object({
    title: z.string().trim().max(300),
    slug: z
      .string()
      .min(1)
      .max(300)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Usa letras minúsculas sin acentos, números y guiones.',
      ),
    description: z.string().trim().max(10000),
    coverMediaId: uuidSchema.nullable(),
    eventDate: isoDateSchema.nullable(),
    location: z.string().trim().max(500).nullable(),
  })
  .partial()
  .strict();
// Missing tokens reach the service and produce EDIT_CONFLICT, like posts.
export const updateAlbumSchema = createAlbumSchema.extend({
  updatedAt: isoDateSchema.optional(),
});
export const albumMediaIdsSchema = z
  .object({
    mediaIds: z
      .array(uuidSchema)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        'No repitas imágenes en la lista.',
      ),
  })
  .strict();
export const addAlbumPhotosSchema = albumMediaIdsSchema.extend({
  mediaIds: albumMediaIdsSchema.shape.mediaIds.refine(
    (ids) => ids.length > 0,
    'Selecciona al menos una imagen.',
  ),
});
export const updateAlbumPhotoSchema = z
  .object({
    caption: z.string().trim().max(2000),
  })
  .strict();

export type AlbumsQuery = z.infer<typeof albumsQuerySchema>;
export type CreateAlbumInput = z.infer<typeof createAlbumSchema>;
export type UpdateAlbumInput = z.infer<typeof updateAlbumSchema>;
export type AlbumTransition = 'publish' | 'unpublish' | 'archive' | 'restore';
export interface AlbumSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: AlbumStatus;
  cover: MediaItem | null;
  eventDate: string | null;
  location: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface AlbumPhoto extends MediaItem {
  caption: string;
  sortOrder: number;
}
export interface AlbumDetail extends AlbumSummary {
  coverMediaId: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  photos: AlbumPhoto[];
}
